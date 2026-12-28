# LLM prompt addendum for ref_id extraction

Append to the extraction system prompt. The OCR text you pass must be the annotated form
from `join_annotated_full_document` / `join_annotated_page_range` (every line prefixed
`P{page}_L{line} : `).

```text
## Source references
The document text is given one line at a time, each prefixed with a reference in the
form P{page}_L{line} (for example "P2_L14 : Invoice No: INV-0042").

For EVERY leaf field in the schema, return an object instead of a bare value:
  { "value": <the extracted value>, "ref_id": "<P{page}_L{line} of the line it came from>" }

Rules:
- ref_id is the reference of the line where the value appears. If a value spans several
  lines (addresses, long descriptions), use the FIRST line.
- Copy the reference exactly as written (e.g. "P1_L7"). Never invent one.
- If a value is computed or not present in the text, set "ref_id": null.
- Arrays of objects (line items) follow the same rule for each leaf:
  "items": [ { "description": {"value": "...", "ref_id": "P2_L20"}, "qty": {"value": 3, "ref_id": "P2_L20"} } ]
- Do not include the reference prefix inside "value".
```

When extracting a page range (document segments), also append
`segment_extraction_instruction([start, end])` so ref_ids stay inside the range, and run
`sanitize_extracted_ref_ids(data, annotated_text, [start, end])` on the response.

JSON-schema tip (structured outputs): wrap each leaf type as
`{"type": "object", "properties": {"value": <original leaf schema>, "ref_id": {"type": ["string", "null"]}}, "required": ["value", "ref_id"]}`.
The indexer and the UI both treat `{value, ref_id}` objects as a single field, so the
displayed data looks exactly like a plain schema.
