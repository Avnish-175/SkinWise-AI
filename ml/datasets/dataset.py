"""PyTorch Dataset and deterministic/augmented transforms for acne severity."""

from __future__ import annotations

from pathlib import Path

import torch
from PIL import Image
from torch.utils.data import Dataset
from torchvision import transforms

from ml.datasets.manifest import ManifestRecord

IMAGENET_MEAN = [0.485, 0.456, 0.406]
IMAGENET_STD = [0.229, 0.224, 0.225]


def get_train_transforms(image_size: int = 224) -> transforms.Compose:
    """Conservative training augmentations: flip, mild rotation, mild brightness/contrast."""
    return transforms.Compose(
        [
            transforms.Resize((image_size, image_size)),
            transforms.RandomHorizontalFlip(p=0.5),
            transforms.RandomRotation(degrees=10),
            transforms.ColorJitter(brightness=0.1, contrast=0.1),
            transforms.ToTensor(),
            transforms.Normalize(mean=IMAGENET_MEAN, std=IMAGENET_STD),
        ]
    )


def get_eval_transforms(image_size: int = 224) -> transforms.Compose:
    """Deterministic preprocessing for validation and test splits."""
    return transforms.Compose(
        [
            transforms.Resize((image_size, image_size)),
            transforms.ToTensor(),
            transforms.Normalize(mean=IMAGENET_MEAN, std=IMAGENET_STD),
        ]
    )


class AcneSeverityDataset(Dataset):
    """PyTorch Dataset loading images on demand from a validated manifest."""

    def __init__(
        self,
        records: list[ManifestRecord],
        transform: transforms.Compose | None = None,
    ) -> None:
        self.records = records
        self.transform = transform or get_eval_transforms()

    def __len__(self) -> int:
        return len(self.records)

    def __getitem__(self, index: int) -> tuple[torch.Tensor, int]:
        record = self.records[index]
        with Image.open(Path(record.image_path)) as img:
            rgb_img = img.convert("RGB")
        tensor = self.transform(rgb_img)
        return tensor, record.label
