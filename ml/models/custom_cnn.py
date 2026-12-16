"""Custom lightweight PyTorch CNN for 4-class acne severity classification.

R&D baseline architecture designed for 3 x 224 x 224 RGB facial images
and 4 output logits (grades 0-3). No pretrained backbone is used.
"""

from __future__ import annotations

import torch
from torch import nn


class CustomAcneCNN(nn.Module):
    """Lightweight 4-block CNN for 4-class acne severity grading (grades 0-3).

    Input tensor shape: (batch_size, 3, 224, 224)
    Output tensor shape: (batch_size, 4) — raw class logits
    """

    def __init__(self, num_classes: int = 4, dropout_rate: float = 0.3) -> None:
        super().__init__()
        self.num_classes = num_classes
        self.dropout_rate = dropout_rate

        # Feature extractor: 4 convolutional blocks progressively downsampling 224 -> 14
        self.features = nn.Sequential(
            # Block 1: (B, 3, 224, 224) -> (B, 32, 112, 112)
            nn.Conv2d(in_channels=3, out_channels=32, kernel_size=3, padding=1, bias=False),
            nn.BatchNorm2d(32),
            nn.ReLU(inplace=True),
            nn.MaxPool2d(kernel_size=2, stride=2),
            # Block 2: (B, 32, 112, 112) -> (B, 64, 56, 56)
            nn.Conv2d(in_channels=32, out_channels=64, kernel_size=3, padding=1, bias=False),
            nn.BatchNorm2d(64),
            nn.ReLU(inplace=True),
            nn.MaxPool2d(kernel_size=2, stride=2),
            # Block 3: (B, 64, 56, 56) -> (B, 128, 28, 28)
            nn.Conv2d(in_channels=64, out_channels=128, kernel_size=3, padding=1, bias=False),
            nn.BatchNorm2d(128),
            nn.ReLU(inplace=True),
            nn.MaxPool2d(kernel_size=2, stride=2),
            # Block 4: (B, 128, 28, 28) -> (B, 256, 14, 14)
            nn.Conv2d(in_channels=128, out_channels=256, kernel_size=3, padding=1, bias=False),
            nn.BatchNorm2d(256),
            nn.ReLU(inplace=True),
            nn.MaxPool2d(kernel_size=2, stride=2),
        )

        # Adaptive pooling decouples the classifier from fixed spatial dimensions:
        # (B, 256, 14, 14) -> (B, 256, 1, 1)
        self.pool = nn.AdaptiveAvgPool2d((1, 1))

        # Classifier head: (B, 256) -> (B, 128) -> (B, num_classes)
        self.classifier = nn.Sequential(
            nn.Dropout(p=dropout_rate),
            nn.Linear(256, 128),
            nn.ReLU(inplace=True),
            nn.Dropout(p=dropout_rate),
            nn.Linear(128, num_classes),
        )

    def forward(self, x: torch.Tensor) -> torch.Tensor:
        x = self.features(x)
        x = self.pool(x)
        x = torch.flatten(x, start_dim=1)  # (B, 256)
        logits = self.classifier(x)        # (B, num_classes)
        return logits
