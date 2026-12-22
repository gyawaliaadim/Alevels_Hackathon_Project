import json
from functools import lru_cache
from pathlib import Path
from typing import Optional

INFO_PATH = Path(__file__).with_name("plant_disease.json")
BACKGROUND_CLASS = "Background_without_leaves"


@lru_cache(maxsize=1)
def _load() -> dict[str, dict]:
    with INFO_PATH.open(encoding="utf-8") as f:
        return {entry["name"]: entry for entry in json.load(f)}


def get_disease_info(name: Optional[str]) -> Optional[dict]:
    return _load().get(name) if name else None