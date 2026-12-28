"""FastAPI wiring for the highlight viewer (adapt storage/auth to the host app).

Two endpoints the frontend needs:
  GET /api/jobs/{job_id}/document           -> the original file (PDF bytes)
  GET /api/extract/{job_id}/text-index      -> {success, fields, region_fields, page_count}
"""
from typing import Any, Dict, List, Optional

from fastapi import APIRouter, HTTPException, Query
from fastapi.responses import FileResponse
from pydantic import BaseModel

from docviz import text_index_payload_from_final_response
# At extraction time call docviz.build_highlight_record(ocr, extracted, provider) and
# persist the result as job.final_response (JSON column / blob).

router = APIRouter()


class TextIndexResponse(BaseModel):
    success: bool
    fields: Dict[str, List[Dict[str, Any]]] = {}
    region_fields: Dict[str, List[Dict[str, Any]]] = {}
    page_count: int = 0
    error: Optional[str] = None


# ---------------------------------------------------------------------------
# 2) Serving the viewer
# ---------------------------------------------------------------------------
def load_job(job_id: str):  # replace with your DB access + permission check
    raise NotImplementedError


@router.get("/api/extract/{job_id}/text-index", response_model=TextIndexResponse)
def get_text_index(job_id: str, part_name: Optional[str] = Query(None)):
    job = load_job(job_id)
    if not job:
        raise HTTPException(404, "Job not found")
    fr = job.final_response
    if not fr:
        return TextIndexResponse(success=False, error="Job output not available yet")
    fields, region_fields, page_count = text_index_payload_from_final_response(fr, part_name=part_name)
    return TextIndexResponse(success=True, fields=fields, region_fields=region_fields, page_count=page_count)


@router.get("/api/jobs/{job_id}/document")
def get_document(job_id: str):
    job = load_job(job_id)
    if not job:
        raise HTTPException(404, "Document not found")
    return FileResponse(job.document_path, media_type="application/pdf", filename=job.document_name)
