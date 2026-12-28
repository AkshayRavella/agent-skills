"""docviz: map LLM-extracted field values back to boxes on the source document.

Pipeline: OCR pages (markdown + line regions with 0-1 polygons)
  -> annotate lines as ``P{page}_L{line} : text`` for the LLM
  -> LLM returns ``{"field": {"value": ..., "ref_id": "P2_L14"}}``
  -> ``TextPositionIndexer.build_index`` (text offsets) + ``build_region_index`` (polygons)
  -> ``build_final_response`` (one merged, persisted record per field)
  -> ``text_index_payload_from_final_response`` -> GET /text-index for the viewer.
"""
from .models import OCRPage, OCRResult, TextRegion, ADI_LABELED_FIELD_REGIONS_KEY
from .ocr_line_refs import annotate_page_markdown, join_annotated_full_document, strip_line_refs_from_pages, sanitize_extracted_ref_ids
from .text_indexer import TextPositionIndexer
from .final_response import build_final_response, text_index_payload_from_final_response, offset_text_index_pages
from .pipeline import build_highlight_record
