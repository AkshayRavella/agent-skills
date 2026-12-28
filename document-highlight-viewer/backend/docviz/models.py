"""Minimal OCR data model (trimmed copy of the source app's ``core/base/models.py``)."""
from __future__ import annotations

from dataclasses import dataclass, field
from typing import Any, Dict, List, Optional, Tuple

# Key inside ``OCRResult.usage_info`` holding Azure DI labeled-field geometry
# (``[{adi_field_name, value_text, page, polygon, confidence}]``). Optional.
ADI_LABELED_FIELD_REGIONS_KEY = "adi_labeled_field_regions"


@dataclass
class TextRegion:
    """One OCR line (or word) with a normalized 0-1 polygon ``[[x,y] x4]`` (TL, TR, BR, BL)."""
    text: str
    polygon: List[List[float]]
    confidence: float = 0.0
    # Tesseract word grouping (optional)
    block_num: Optional[int] = None
    par_num: Optional[int] = None
    line_num: Optional[int] = None
    word_num: Optional[int] = None
    # Azure DI (offset, length) spans into analyze-result content; lets word boxes tighten line boxes
    content_spans: List[Tuple[int, int]] = field(default_factory=list)


@dataclass
class OCRPage:
    """One page. ``markdown`` lines must be 1:1 with ``regions`` for line-level providers
    (Paddle, Azure DI) so ``P{page}_L{line}`` resolves to the right polygon."""
    index: int                      # 0-based
    markdown: str
    regions: List[TextRegion] = field(default_factory=list)
    word_regions: List[TextRegion] = field(default_factory=list)
    dimensions: Optional[Dict[str, Any]] = None


@dataclass
class OCRResult:
    pages: List[OCRPage]
    usage_info: Dict[str, Any] = field(default_factory=dict)

    @property
    def full_text(self) -> str:
        return "\n\n---PAGE BREAK---\n\n".join(p.markdown or "" for p in self.pages)
