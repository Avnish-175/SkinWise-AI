"""Deterministic train/validation/test splitting with subject-level grouping."""

from __future__ import annotations

import csv
import json
import warnings
from dataclasses import asdict, dataclass
from pathlib import Path

from sklearn.model_selection import GroupShuffleSplit, StratifiedShuffleSplit

from ml.datasets.manifest import ManifestRecord


@dataclass(frozen=True)
class SplitSummary:
    seed: int
    total_records: int
    train_count: int
    val_count: int
    test_count: int
    subject_independent: bool
    limitation_note: str | None


def _write_split_csv(records: list[ManifestRecord], output_path: Path) -> None:
    output_path.parent.mkdir(parents=True, exist_ok=True)
    with output_path.open("w", encoding="utf-8", newline="") as f:
        writer = csv.DictWriter(f, fieldnames=["image_path", "label", "subject_id"])
        writer.writeheader()
        for rec in records:
            writer.writerow(
                {
                    "image_path": rec.image_path,
                    "label": rec.label,
                    "subject_id": rec.subject_id or "",
                }
            )


def create_splits(
    records: list[ManifestRecord],
    output_dir: Path,
    seed: int = 42,
    train_ratio: float = 0.70,
    val_ratio: float = 0.15,
    test_ratio: float = 0.15,
) -> SplitSummary:
    """Split records into 70/15/15 train/val/test sets and save split manifests.

    Groups by subject_id when all records have reliable subject_ids.
    If subject_ids are missing, falls back to stratified splitting and records
    that the split is NOT guaranteed to be subject-independent.
    """
    if abs((train_ratio + val_ratio + test_ratio) - 1.0) > 1e-6:
        raise ValueError("train_ratio + val_ratio + test_ratio must equal 1.0")

    if not records:
        raise ValueError("Cannot create dataset splits from an empty record list.")
    if min(train_ratio, val_ratio, test_ratio) <= 0:
        raise ValueError("All split ratios must be greater than zero.")

    labels = [r.label for r in records]
    subjects = [r.subject_id for r in records]
    has_all_subjects = all(s is not None and s != "" for s in subjects)
    unique_subjects = set(subjects)

    if has_all_subjects and len(unique_subjects) < 3:
        raise ValueError(
            "At least three distinct subject_id groups are required for disjoint "
            "train/validation/test splits. Add more subjects or explicitly use a "
            "non-subject-independent split after reviewing the leakage risk."
        )

    if has_all_subjects:
        subject_independent = True
        limitation_note = None

        # First split: train vs (val + test)
        gss1 = GroupShuffleSplit(n_splits=1, test_size=(val_ratio + test_ratio), random_state=seed)
        train_idx, temp_idx = next(gss1.split(records, labels, groups=subjects))

        temp_records = [records[i] for i in temp_idx]
        temp_labels = [labels[i] for i in temp_idx]
        temp_subjects = [subjects[i] for i in temp_idx]

        relative_test = test_ratio / (val_ratio + test_ratio)
        gss2 = GroupShuffleSplit(n_splits=1, test_size=relative_test, random_state=seed)
        val_rel_idx, test_rel_idx = next(gss2.split(temp_records, temp_labels, groups=temp_subjects))

        train_records = [records[i] for i in train_idx]
        val_records = [temp_records[i] for i in val_rel_idx]
        test_records = [temp_records[i] for i in test_rel_idx]
    else:
        subject_independent = False
        limitation_note = (
            "Reliable subject_id values were unavailable for all records. "
            "Stratified random splitting was used instead; this benchmark CANNOT "
            "be treated as subject-independent or leakage-safe without explicit review."
        )
        warnings.warn(limitation_note, UserWarning, stacklevel=2)

        sss1 = StratifiedShuffleSplit(n_splits=1, test_size=(val_ratio + test_ratio), random_state=seed)
        train_idx, temp_idx = next(sss1.split(records, labels))

        temp_records = [records[i] for i in temp_idx]
        temp_labels = [labels[i] for i in temp_idx]

        relative_test = test_ratio / (val_ratio + test_ratio)
        sss2 = StratifiedShuffleSplit(n_splits=1, test_size=relative_test, random_state=seed)
        val_rel_idx, test_rel_idx = next(sss2.split(temp_records, temp_labels))

        train_records = [records[i] for i in train_idx]
        val_records = [temp_records[i] for i in val_rel_idx]
        test_records = [temp_records[i] for i in test_rel_idx]

    output_dir.mkdir(parents=True, exist_ok=True)
    _write_split_csv(train_records, output_dir / "train.csv")
    _write_split_csv(val_records, output_dir / "val.csv")
    _write_split_csv(test_records, output_dir / "test.csv")

    summary = SplitSummary(
        seed=seed,
        total_records=len(records),
        train_count=len(train_records),
        val_count=len(val_records),
        test_count=len(test_records),
        subject_independent=subject_independent,
        limitation_note=limitation_note,
    )
    with (output_dir / "split_summary.json").open("w", encoding="utf-8") as f:
        json.dump(asdict(summary), f, indent=2)

    return summary
