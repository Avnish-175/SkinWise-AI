"""CSV manifest loading and validation for acne severity datasets."""

from __future__ import annotations

import csv
import json
from dataclasses import asdict, dataclass, field
from pathlib import Path

from PIL import Image, UnidentifiedImageError

VALID_LABELS = {0, 1, 2, 3}


@dataclass(frozen=True)
class ManifestRecord:
    image_path: str
    label: int
    subject_id: str | None = None


@dataclass(frozen=True)
class InvalidRecord:
    row_index: int
    image_path: str
    reason: str


@dataclass
class DatasetValidationReport:
    manifest_path: str
    total_rows: int = 0
    valid_count: int = 0
    invalid_count: int = 0
    missing_subject_id_count: int = 0
    class_counts: dict[int, int] = field(default_factory=lambda: {0: 0, 1: 0, 2: 0, 3: 0})
    invalid_records: list[InvalidRecord] = field(default_factory=list)

    def to_json(self, output_path: Path) -> None:
        output_path.parent.mkdir(parents=True, exist_ok=True)
        with output_path.open("w", encoding="utf-8") as f:
            json.dump(asdict(self), f, indent=2)


def validate_manifest(
    manifest_path: Path,
    verify_images: bool = True,
) -> tuple[list[ManifestRecord], DatasetValidationReport]:
    """Load and validate a CSV manifest with columns: image_path, label, [subject_id].

    Invalid records are never silently discarded; they are recorded in the report.
    """
    report = DatasetValidationReport(manifest_path=str(manifest_path))
    valid_records: list[ManifestRecord] = []

    with manifest_path.open("r", encoding="utf-8", newline="") as f:
        reader = csv.DictReader(f)
        if not reader.fieldnames or "image_path" not in reader.fieldnames or "label" not in reader.fieldnames:
            raise ValueError("CSV manifest must contain 'image_path' and 'label' columns.")

        for idx, row in enumerate(reader, start=1):
            report.total_rows += 1
            raw_path = (row.get("image_path") or "").strip()
            raw_label = (row.get("label") or "").strip()
            raw_subject = (row.get("subject_id") or "").strip() or None

            if not raw_path:
                report.invalid_records.append(InvalidRecord(idx, raw_path, "Missing image_path"))
                continue

            img_path = Path(raw_path)
            # Resolve relative image paths against the manifest directory, not the process CWD.
            if not img_path.is_absolute():
                img_path = manifest_path.resolve().parent / img_path
            img_path = img_path.resolve()
            if not img_path.is_file():
                report.invalid_records.append(InvalidRecord(idx, raw_path, "Image file not found"))
                continue

            try:
                label = int(raw_label)
            except ValueError:
                report.invalid_records.append(InvalidRecord(idx, raw_path, f"Non-integer label: {raw_label!r}"))
                continue

            if label not in VALID_LABELS:
                report.invalid_records.append(InvalidRecord(idx, raw_path, f"Label out of range (0-3): {label}"))
                continue

            if verify_images:
                try:
                    with Image.open(img_path) as img:
                        img.verify()
                except (UnidentifiedImageError, OSError) as exc:
                    report.invalid_records.append(InvalidRecord(idx, raw_path, f"Unreadable image: {exc}"))
                    continue

            if raw_subject is None:
                report.missing_subject_id_count += 1

            valid_records.append(ManifestRecord(image_path=str(img_path), label=label, subject_id=raw_subject))
            report.class_counts[label] = report.class_counts.get(label, 0) + 1

    report.valid_count = len(valid_records)
    report.invalid_count = len(report.invalid_records)
    return valid_records, report
