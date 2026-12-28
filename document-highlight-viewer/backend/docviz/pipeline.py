"""Glue: OCR + LLM output -> the persisted per-field highlight record (``final_response``)."""
from typing import Any, Dict

from .final_response import build_final_response
from .models import OCRResult
from .ocr_line_refs import join_annotated_full_document, sanitize_extracted_ref_ids, strip_line_refs_from_pages
from .text_indexer import TextPositionIndexer


def build_highlight_record(ocr: OCRResult, extracted: Dict[str, Any], ocr_provider: str) -> Dict[str, Any]:
    """Return the ``final_response`` to persist on the job (JSON column or blob)."""
    annotated = join_annotated_full_document(ocr)                 # what the LLM saw
    extracted = sanitize_extracted_ref_ids(extracted, annotated, None)  # fix bad/out-of-range ref_ids

    indexer = TextPositionIndexer()
    # Text-layer index uses RAW page text (no P{n}_L{k} prefixes) so offsets match the PDF.
    raw_pages = strip_line_refs_from_pages([p.markdown or "" for p in ocr.pages])
    text_index = indexer.build_index(extracted_data=extracted, ocr_pages=raw_pages)
    index_data = indexer.to_json(text_index)
    index_data["page_count"] = len(ocr.pages)

    if any(p.regions for p in ocr.pages):
        index_data["region_fields"] = indexer.build_region_index(
            extracted_data=extracted,
            ocr_pages=ocr.pages,
            ocr_provider=ocr_provider,        # "paddle" | "tesseract" | "azure_doc_intelligence"
            usage_info=ocr.usage_info,
        )
    return build_final_response(extracted, index_data)


