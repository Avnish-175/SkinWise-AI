"""Training configuration for the custom PyTorch CNN."""

from __future__ import annotations

import json
from dataclasses import asdict, dataclass
from pathlib import Path


@dataclass
class TrainConfig:
    manifest_path: str
    artifacts_dir: str = "ml/artifacts/custom_cnn"
    image_size: int = 224
    num_classes: int = 4
    batch_size: int = 8
    learning_rate: float = 0.001
    weight_decay: float = 1e-4
    epochs: int = 15
    patience: int = 5
    seed: int = 42
    num_workers: int = 2
    dropout_rate: float = 0.3
    use_class_weights: bool = True
    use_amp: bool = True
    early_stopping_metric: str = "val_macro_f1"  # or "val_loss"

    def save(self, path: Path) -> None:
        path.parent.mkdir(parents=True, exist_ok=True)
        with path.open("w", encoding="utf-8") as f:
            json.dump(asdict(self), f, indent=2)
