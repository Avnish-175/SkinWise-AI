"""Two-stage transfer learning pipeline for MobileNetV3-Small.

Reuses Phase 4 dataset validation, deterministic splitting, transforms,
class-weight computation, and epoch loops.
"""

from __future__ import annotations

import argparse
import json
from dataclasses import asdict, dataclass
from pathlib import Path

import torch
from torch import nn
from torch.utils.data import DataLoader

from ml.datasets.dataset import AcneSeverityDataset, get_eval_transforms, get_train_transforms
from ml.datasets.manifest import validate_manifest
from ml.datasets.split import create_splits
from ml.models.mobilenet import (
    PRETRAINED_WEIGHT_ID,
    build_mobilenet_v3_small,
    get_layer_freeze_summary,
    get_parameter_groups,
)
from ml.training.train import compute_class_weights, run_epoch, set_seed


@dataclass
class MobileNetTrainConfig:
    manifest_path: str
    splits_dir: str = "ml/artifacts/custom_cnn/splits"
    artifacts_dir: str = "ml/artifacts/mobilenet_v3_small"
    image_size: int = 224
    num_classes: int = 4
    batch_size: int = 8
    stage_a_epochs: int = 5
    stage_b_epochs: int = 10
    classifier_lr: float = 1e-3
    backbone_lr: float = 1e-4
    weight_decay: float = 1e-4
    patience: int = 5
    seed: int = 42
    num_workers: int = 2
    pretrained: bool = True
    unfreeze_last_n_blocks: int = 3
    use_class_weights: bool = True
    use_amp: bool = True
    early_stopping_metric: str = "val_macro_f1"  # or "val_loss"


def _run_stage(
    stage_name: str,
    model: nn.Module,
    train_loader: DataLoader,
    val_loader: DataLoader,
    criterion: nn.Module,
    optimizer: torch.optim.Optimizer,
    scaler: torch.amp.GradScaler | None,
    device: torch.device,
    epochs: int,
    patience: int,
    early_stopping_metric: str,
    best_metric: float,
    checkpoint_path: Path,
    pretrained_weight_id: str | None,
    history_epochs: list[dict[str, object]],
) -> float:
    epochs_no_improve = 0
    for epoch in range(1, epochs + 1):
        train_loss, train_f1 = run_epoch(
            model, train_loader, criterion, device, optimizer=optimizer, scaler=scaler
        )
        val_loss, val_f1 = run_epoch(model, val_loader, criterion, device)

        history_epochs.append(
            {
                "stage": stage_name,
                "epoch": epoch,
                "train_loss": round(train_loss, 4),
                "train_macro_f1": round(train_f1, 4),
                "val_loss": round(val_loss, 4),
                "val_macro_f1": round(val_f1, 4),
            }
        )

        current = val_f1 if early_stopping_metric == "val_macro_f1" else val_loss
        improved = (
            current > best_metric
            if early_stopping_metric == "val_macro_f1"
            else current < best_metric
        )
        if improved:
            best_metric = current
            epochs_no_improve = 0
            torch.save(
                {
                    "stage": stage_name,
                    "epoch": epoch,
                    "model_state_dict": model.state_dict(),
                    "best_metric": best_metric,
                    "metric_name": early_stopping_metric,
                    "architecture": "mobilenet_v3_small",
                    "pretrained_weights": pretrained_weight_id,
                },
                checkpoint_path,
            )
        else:
            epochs_no_improve += 1
            if epochs_no_improve >= patience:
                break

    return best_metric


def train_mobilenet(config: MobileNetTrainConfig) -> None:
    set_seed(config.seed)
    device = torch.device("cuda" if torch.cuda.is_available() else "cpu")
    artifacts_dir = Path(config.artifacts_dir)
    artifacts_dir.mkdir(parents=True, exist_ok=True)

    # Reuse existing splits if available; otherwise create deterministic splits
    splits_dir = Path(config.splits_dir)
    if not all((splits_dir / name).is_file() for name in ("train.csv", "val.csv", "test.csv")):
        records, val_report = validate_manifest(Path(config.manifest_path), verify_images=True)
        val_report.to_json(artifacts_dir / "dataset_validation_report.json")
        if not records:
            raise RuntimeError("No valid records found in manifest. Aborting training.")
        create_splits(records, output_dir=splits_dir, seed=config.seed)

    train_records, _ = validate_manifest(splits_dir / "train.csv", verify_images=False)
    val_records, _ = validate_manifest(splits_dir / "val.csv", verify_images=False)

    train_ds = AcneSeverityDataset(train_records, transform=get_train_transforms(config.image_size))
    val_ds = AcneSeverityDataset(val_records, transform=get_eval_transforms(config.image_size))

    pin_mem = device.type == "cuda"
    train_loader = DataLoader(
        train_ds,
        batch_size=config.batch_size,
        shuffle=True,
        num_workers=config.num_workers,
        pin_memory=pin_mem,
    )
    val_loader = DataLoader(
        val_ds,
        batch_size=config.batch_size,
        shuffle=False,
        num_workers=config.num_workers,
        pin_memory=pin_mem,
    )

    weights = (
        compute_class_weights(train_records, config.num_classes).to(device)
        if config.use_class_weights
        else None
    )
    criterion = nn.CrossEntropyLoss(weight=weights)
    scaler = torch.amp.GradScaler("cuda") if (config.use_amp and device.type == "cuda") else None
    checkpoint_path = artifacts_dir / "best_model.pt"

    history_epochs: list[dict[str, object]] = []
    best_metric = -1.0 if config.early_stopping_metric == "val_macro_f1" else float("inf")

    # Stage A: Feature extraction (frozen backbone, train classifier head)
    model = build_mobilenet_v3_small(
        num_classes=config.num_classes,
        pretrained=config.pretrained,
        freeze_backbone=True,
        unfreeze_last_n_blocks=0,
    ).to(device)
    stage_a_layers = get_layer_freeze_summary(model)

    if config.stage_a_epochs > 0:
        opt_a = torch.optim.AdamW(
            get_parameter_groups(model, backbone_lr=config.backbone_lr, classifier_lr=config.classifier_lr),
            weight_decay=config.weight_decay,
        )
        best_metric = _run_stage(
            "stage_a_feature_extraction",
            model,
            train_loader,
            val_loader,
            criterion,
            opt_a,
            scaler,
            device,
            config.stage_a_epochs,
            config.patience,
            config.early_stopping_metric,
            best_metric,
            checkpoint_path,
            PRETRAINED_WEIGHT_ID if config.pretrained else None,
            history_epochs,
        )

    # Stage B: Fine-tuning (unfreeze final N feature blocks with smaller backbone LR)
    stage_b_layers = stage_a_layers
    if config.stage_b_epochs > 0 and config.unfreeze_last_n_blocks > 0:
        if checkpoint_path.is_file():
            best_ckpt = torch.load(checkpoint_path, map_location=device, weights_only=True)
            model.load_state_dict(best_ckpt["model_state_dict"])
        total_blocks = len(model.features)
        n = min(config.unfreeze_last_n_blocks, total_blocks)
        for block in model.features[total_blocks - n :]:
            for param in block.parameters():
                param.requires_grad = True
        stage_b_layers = get_layer_freeze_summary(model)

        opt_b = torch.optim.AdamW(
            get_parameter_groups(model, backbone_lr=config.backbone_lr, classifier_lr=config.classifier_lr),
            weight_decay=config.weight_decay,
        )
        _run_stage(
            "stage_b_fine_tuning",
            model,
            train_loader,
            val_loader,
            criterion,
            opt_b,
            scaler,
            device,
            config.stage_b_epochs,
            config.patience,
            config.early_stopping_metric,
            best_metric,
            checkpoint_path,
            PRETRAINED_WEIGHT_ID if config.pretrained else None,
            history_epochs,
        )

    run_config = {
        **asdict(config),
        "architecture": "mobilenet_v3_small",
        "pretrained_weight_id": PRETRAINED_WEIGHT_ID if config.pretrained else None,
        "device": str(device),
        "stage_a_layers": stage_a_layers,
        "stage_b_layers": stage_b_layers,
    }
    with (artifacts_dir / "config.json").open("w", encoding="utf-8") as f:
        json.dump(run_config, f, indent=2)

    with (artifacts_dir / "training_history.json").open("w", encoding="utf-8") as f:
        json.dump({"device": str(device), "epochs": history_epochs}, f, indent=2)


def main() -> None:
    parser = argparse.ArgumentParser(description="Train MobileNetV3-Small on acne severity manifest.")
    parser.add_argument("--manifest", required=True, help="Path to CSV manifest.")
    parser.add_argument("--splits-dir", default="ml/artifacts/custom_cnn/splits")
    parser.add_argument("--artifacts-dir", default="ml/artifacts/mobilenet_v3_small")
    parser.add_argument("--stage-a-epochs", type=int, default=5)
    parser.add_argument("--stage-b-epochs", type=int, default=10)
    parser.add_argument("--batch-size", type=int, default=8)
    parser.add_argument("--no-pretrained", action="store_true", help="Initialize without pretrained weights.")
    args = parser.parse_args()

    cfg = MobileNetTrainConfig(
        manifest_path=args.manifest,
        splits_dir=args.splits_dir,
        artifacts_dir=args.artifacts_dir,
        stage_a_epochs=args.stage_a_epochs,
        stage_b_epochs=args.stage_b_epochs,
        batch_size=args.batch_size,
        pretrained=not args.no_pretrained,
    )
    train_mobilenet(cfg)


if __name__ == "__main__":
    main()
