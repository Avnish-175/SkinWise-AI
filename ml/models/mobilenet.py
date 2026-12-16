"""MobileNetV3-Small transfer learning model factory for 4-class acne severity.

Supports Stage A (feature extraction with frozen backbone) and Stage B
(fine-tuning the final feature blocks with separate learning rates).
"""

from __future__ import annotations

import torch
from torch import nn
from torchvision.models import MobileNet_V3_Small_Weights, mobilenet_v3_small

PRETRAINED_WEIGHT_ID = "MobileNet_V3_Small_Weights.IMAGENET1K_V1"


def build_mobilenet_v3_small(
    num_classes: int = 4,
    pretrained: bool = True,
    freeze_backbone: bool = True,
    unfreeze_last_n_blocks: int = 0,
) -> nn.Module:
    """Create a MobileNetV3-Small model for 4-class acne severity (grades 0-3).

    Args:
        num_classes: Number of output classes (default 4).
        pretrained: Load official ImageNet1K pretrained weights. Raises RuntimeError
            if weights cannot be loaded (never silently falls back to random init).
        freeze_backbone: Freeze all feature extractor layers initially (Stage A).
        unfreeze_last_n_blocks: Number of final blocks in `model.features` to unfreeze
            for fine-tuning (Stage B). Ignored if `freeze_backbone=False`.
    """
    weights = MobileNet_V3_Small_Weights.DEFAULT if pretrained else None
    try:
        model = mobilenet_v3_small(weights=weights)
    except Exception as exc:
        if pretrained:
            raise RuntimeError(
                f"Failed to load pretrained weights ({PRETRAINED_WEIGHT_ID}): {exc}. "
                "If running offline without cached weights, pass --no-pretrained (pretrained=False) "
                "to initialize randomly."
            ) from exc
        raise

    # Replace the final linear layer in MobileNetV3-Small's classifier
    in_features = model.classifier[-1].in_features
    model.classifier[-1] = nn.Linear(in_features, num_classes)

    # Configure freezing / unfreezing
    if freeze_backbone:
        for param in model.features.parameters():
            param.requires_grad = False

        if unfreeze_last_n_blocks > 0:
            total_blocks = len(model.features)
            n = min(unfreeze_last_n_blocks, total_blocks)
            for block in model.features[total_blocks - n :]:
                for param in block.parameters():
                    param.requires_grad = True
    else:
        for param in model.features.parameters():
            param.requires_grad = True

    # Classifier head is always trainable
    for param in model.classifier.parameters():
        param.requires_grad = True

    return model


def get_parameter_groups(
    model: nn.Module,
    backbone_lr: float = 1e-4,
    classifier_lr: float = 1e-3,
) -> list[dict[str, object]]:
    """Build separate AdamW parameter groups for unfrozen backbone and classifier."""
    backbone_params = [p for p in model.features.parameters() if p.requires_grad]
    classifier_params = [p for p in model.classifier.parameters() if p.requires_grad]

    groups: list[dict[str, object]] = []
    if backbone_params:
        groups.append({"params": backbone_params, "lr": backbone_lr})
    if classifier_params:
        groups.append({"params": classifier_params, "lr": classifier_lr})
    return groups


def get_layer_freeze_summary(model: nn.Module) -> dict[str, list[str]]:
    """Return names of frozen vs. trainable top-level feature blocks and classifier."""
    frozen: list[str] = []
    trainable: list[str] = []

    for idx, block in enumerate(model.features):
        has_trainable = any(p.requires_grad for p in block.parameters())
        name = f"features.{idx}"
        (trainable if has_trainable else frozen).append(name)

    classifier_trainable = any(p.requires_grad for p in model.classifier.parameters())
    (trainable if classifier_trainable else frozen).append("classifier")
    return {"frozen": frozen, "trainable": trainable}
