---
name: document-highlight-viewer
description: Build a document preview that highlights where each extracted field came from (coloured boxes on the PDF page, hover/click sync, auto-jump to page and auto-scroll to centre), backed by OCR line references, LLM ref_ids and normalized polygons. Use when building document AI / IDP / extraction review UIs, "show source" or citation highlighting on PDFs, or porting this viewer into another project.
---

# Document highlight viewer

Extracted data on the left, the original PDF on the right. Hover a field and a coloured
box appears around the exact value on the page, the viewer flips to that page and smoothly
scrolls the box to the centre; click and the box sticks (pulsing) until clicked again.
"Show all" outlines every located field at once, each in its own colour that matches the
dot next to its row. Optional: draw a box by hand to correct a field's location.

Harvested from the Intelligent Document Processing app (Next.js 15 + react-pdf 9 frontend,
FastAPI backend, Paddle / Tesseract / Azure Document Intelligence OCR). Everything needed
to rebuild it is in this folder; the code is the shipped code, with imports made portable.

```
document-highlight-viewer/
├── SKILL.md                         this guide
├── backend/
│   ├── docviz/                      standalone Python package (no app imports)
│   │   ├── models.py                TextRegion, OCRPage, OCRResult
│   │   ├── ocr_regions.py           engine output -> normalized 0-1 polygons
│   │   ├── ocr_line_refs.py         P{page}_L{line} annotation, parsing, sanitizing
│   │   ├── ref_id_regions.py        ref_id + value -> one polygon (the clever part)
│   │   ├── text_indexer.py          text offsets + region index (fallback matching)
│   │   ├── final_response.py        persisted per-field record + /text-index payload
│   │   ├── pipeline.py              build_highlight_record(ocr, extracted, provider)
│   │   └── specials.py              barcode / signature passthrough
│   ├── api_example.py               FastAPI endpoints
│   └── prompt_addendum.md           LLM instructions for {value, ref_id}
└── frontend/
    ├── lib/text-index-api.ts        types + fetchers (text index, document blob)
    ├── lib/cn.ts
    ├── hooks/use-pdf-highlighting.ts  state: hover/select/show-all, colours, page
    ├── components/pdf-viewer/
    │   ├── index.tsx                PDFViewer: react-pdf page, zoom, pan, pages, scroll-to-box
    │   ├── highlight-overlay.tsx    draws boxes (polygon path + text-layer fallback)
    │   └── draw-overlay.tsx         drag-to-draw correction box
    ├── styles/highlight.css
    └── examples/ExtractionReview.tsx  minimal two-pane screen wiring it all together
```

---

## 1. How it works (end to end)

```
 PDF ──OCR──► pages: markdown lines + line regions (polygon per line, 0–1 coords)
                 │
                 ├─ annotate: "P2_L14 : Invoice No: INV-0042"  ──►  LLM
                 │                                                   │
                 │      {"invoice_number": {"value": "INV-0042", "ref_id": "P2_L14"}}
                 ▼                                                   ▼
   TextPositionIndexer.build_region_index  (ref_id → polygon, else value search)
   TextPositionIndexer.build_index         (value → char offsets in page text)
                 │
                 ▼
   build_final_response → ONE record per field path, persisted on the job:
     "buyer.name": {value, ref_id, page, polygon, confidence, match_type, start, end, ...}
                 │
   GET /api/extract/{job}/text-index  →  { fields: {path: [TextMatch]}, region_fields: {path: [RegionMatch]}, page_count }
                 │
   usePDFHighlighting(jobId)  ── hover/select field path ──►  HighlightItem[] (+ highlightPage)
                 │
   <PDFViewer highlights activeFieldId initialPage>  →  HighlightOverlay boxes  →  scroll box to centre
```

Key ideas:

1. **Coordinates are normalized 0–1** relative to page width/height, everywhere. The
   backend never sends pixels; the frontend multiplies by the rendered page size, so zoom,
   rotation of the container and responsive width never break the boxes.
2. **The LLM tells us where it read each value** (`ref_id = P{page}_L{line}`), because
   searching for a value like "1" or "Total" in the page is ambiguous. The resolver then
   finds the exact polygon around that line (±5 lines), merges multi-line values,
   tightens to word boxes when available.
3. **Two independent fallbacks** keep highlighting working without good geometry:
   value search over OCR regions (`region_exact` / `region_numeric`), and text-layer
   search inside the PDF's own selectable text (frontend `findTextBounds`).
4. **Field paths are the join key**: `buyer.name`, `items[0].qty`. The backend flattens
   with the same rules the UI uses (`{value, ref_id}` objects are one leaf).

---

## 2. Backend API contract

### `GET /api/extract/{job_id}/text-index?part_name=segment-0`

```json
{
  "success": true,
  "page_count": 3,
  "fields": {
    "invoice_number": [{ "page": 1, "start": 22, "end": 30, "value": "INV-0042", "match_type": "exact", "confidence": 1.0 }],
    "total":          [{ "page": 1, "start": 38, "end": 47, "value": "35400", "match_type": "number_format", "confidence": 0.95 }]
  },
  "region_fields": {
    "invoice_number": [{ "page": 1, "value": "INV-0042", "polygon": [[0.1,0.2],[0.5,0.2],[0.5,0.25],[0.1,0.25]], "confidence": 0.99, "match_type": "region_ref_id" }],
    "vendor":         [{ "page": 1, "value": "ACME Corp", "polygon": [[0.1,0.1],[0.5,0.1],[0.5,0.15],[0.1,0.15]], "confidence": 0.99, "match_type": "region_exact" }]
  }
}
```

- `fields` = text-layer matches (page + character offsets + the matched `value`). The UI
  uses only `page` and `value` (it re-finds the value in the PDF's text layer).
- `region_fields` = polygon matches; **preferred** by the UI when present. Polygon order
  is TL, TR, BR, BL; the UI takes the axis-aligned bounding box.
- `match_type` values: `region_ref_id` (resolved from the LLM's line ref),
  `adi_labeled_field` (Azure DI prebuilt field geometry), `region_exact`,
  `region_numeric`, `user_drawn`, `barcode_feature`, `signature_feature`; text:
  `exact`, `number_format`, `partial`.
- Multi-part jobs (one PDF split into segments) store `{_meta, parts: {name: record}}`;
  `part_name` picks a part (defaults to the first).

### `GET /api/jobs/{job_id}/document`

The original file bytes (auth-protected). The frontend fetches it as a `Blob` and passes it
to `<PDFViewer file={blob} />`.

### Optional: `PATCH /api/jobs/{job_id}/parts/{part}/fields`

Body `{ updates: [{ path: "buyer.name", page: 2, polygon: [[x,y]x4] }] }` → backend
`patch_final_response_geometry` writes the box into the record with `user_drawn: true` so
re-indexing never overwrites a human correction (see source `field_corrections.py`).

---

## 3. Backend build steps

**B1. OCR with geometry.** For each page produce `OCRPage(index, markdown, regions)`:
`markdown` = the page text, one OCR line per line; `regions[i]` = the polygon of line
`i+1`, **1:1 with markdown lines** (this alignment is what makes `ref_id` → polygon work).
Use the converters in `ocr_regions.py`:

| Engine | Converter | Region level |
|---|---|---|
| PaddleOCR | `build_text_regions_from_paddle(texts, dt_polys, scores, img_w, img_h)` | line |
| Tesseract | `build_text_regions_from_tesseract_data(image_to_data dict, w, h)` | word (grouped by block/par/line) |
| Azure DI | `build_text_regions_from_adi_lines(page.lines, page.width, page.height)` + `..._adi_words` into `word_regions` | line (+ words to tighten) |
| Anything else | `normalize_rect_to_polygon(left, top, w, h, img_w, img_h)` | your choice |

Blank lines still get a (placeholder) region so indices stay aligned. If the engine returns
no geometry, skip `regions`; highlighting falls back to the text layer.

**B2. Annotate for the LLM.** `join_annotated_full_document(ocr)` (or
`join_annotated_page_range(ocr, start, end)` per segment) prefixes every line with
`P{page}_L{line} : `. Send that text, plus `prompt_addendum.md`, so the LLM returns
`{"value": ..., "ref_id": "P2_L14"}` for every leaf (arrays of objects too).

**B3. Sanitize.** `sanitize_extracted_ref_ids(data, annotated, page_range)` repairs
ref_ids that point outside the segment (re-finds the value's line) or clears them.

**B4. Index + persist.** `build_highlight_record(ocr, extracted, provider)` (in
`pipeline.py`) runs:
- `build_index(extracted, raw_pages)` on **raw** page text (refs stripped with
  `strip_line_refs_from_pages`) so offsets match the document.
  Matching ladder per value: case-insensitive exact → number formats (`35400` ↔
  `35,400.00`, optional `.0+`, no partial digits) → multi-word partial (first word … last
  word, ≤ 2.5× length) ; single characters only if a standalone digit.
- `build_region_index(extracted, ocr.pages, provider, usage_info)`: per field, in order:
  Azure DI labeled-field geometry (value match) → **`ref_id` resolution** → first OCR region
  whose text contains the value (or numerically equals it).
- `build_final_response(extracted, index_data)` → one record per field path. Store it on
  the job (JSON column) — this is what `/text-index` serves; it also lets human
  corrections patch single fields.

`ref_id` resolution (`ref_id_regions.resolve_ref_id_polygon`), line-level providers:
0) the ref line itself if the whole value is on it; 1) any line within ±5 that contains
the whole value (tie-break: nearest, then numeric checks); 1b) a 64-hex IRN split across
≤3 consecutive lines; 2) multi-line values (addresses): merge every line in the window
whose tokens are all in the value (relaxed to 50% of tokens when the value is spread over
lines and has ≥3 words), ≤15 lines, ≤24-line span, ≥25% word overlap; 3) any line in the
window with a partial/numeric match. Merged polygons are axis-aligned unions; single-line
hits are tightened to the value's words when word boxes exist. Tesseract uses word groups
and prefers the narrowest word box for numbers.

**B5. Serve.** `api_example.py`: `/text-index` maps the stored record back with
`text_index_payload_from_final_response(final_response, part_name)`; `/document` streams
the file. Enforce the same access check on both.

**Smoke test** (no web server needed):

```python
from docviz import *
md = "ACME Corp\nInvoice No: INV-0042\nTotal: 35,400.00"
regs = [TextRegion(t, [[.1,.1+i*.1],[.5,.1+i*.1],[.5,.15+i*.1],[.1,.15+i*.1]], .99) for i, t in enumerate(md.splitlines())]
ocr = OCRResult(pages=[OCRPage(index=0, markdown=md, regions=regs)])
fr = build_highlight_record(ocr, {"invoice_number": {"value": "INV-0042", "ref_id": "P1_L2"},
                                  "total": {"value": 35400, "ref_id": "P1_L3"}, "vendor": "ACME Corp"}, "paddle")
print(text_index_payload_from_final_response(fr))
# invoice_number/total -> region_ref_id on lines 2/3; vendor (no ref) -> region_exact on line 1
```

---

## 4. Frontend build steps

**F1. Install and set up pdf.js.**

```bash
npm i react-pdf@^9 @tanstack/react-query lucide-react
cp node_modules/pdfjs-dist/build/pdf.worker.min.mjs public/pdf.worker.min.mjs
```

The viewer sets `pdfjs.GlobalWorkerOptions.workerSrc = '/pdf.worker.min.mjs'` (a local copy
works with Vite, Next/Turbopack and offline). Keep the worker version equal to the
installed `pdfjs-dist`. Import `react-pdf/dist/Page/TextLayer.css` and
`AnnotationLayer.css` (already in `index.tsx`) — **the text layer must render**: the
overlay measures it for positioning and uses it for the text fallback. Wrap the app in a
`QueryClientProvider`. In Next.js, load the viewer client-only:
`dynamic(() => import('…/pdf-viewer').then(m => m.PDFViewer), { ssr: false })`.

**F2. Copy files** from `frontend/` keeping the relative layout (or fix the 3 relative
imports). Set `API_BASE_URL` and `authHeaders()` in `lib/text-index-api.ts`. Import
`styles/highlight.css` once. The components use Tailwind utility classes for chrome
(toolbar, pagination); without Tailwind, restyle those few elements — the highlight logic
does not depend on them.

**F3. Wire the screen** (see `examples/ExtractionReview.tsx`):

```tsx
const { indexedFieldKeys, selectedField, hoveredField, highlightPage,
        selectField, hoverField, hasHighlights, getHighlightsForPDF } = usePDFHighlighting(jobId);

useEffect(() => { if (highlightPage) setCurrentPage(p => p === highlightPage ? p : highlightPage); }, [highlightPage]);

<Row onMouseEnter={() => hoverField(key)} onMouseLeave={() => hoverField(null)} onClick={() => selectField(key)} />

<PDFViewer file={blob} highlights={getHighlightsForPDF()}
           initialPage={currentPage || highlightPage || undefined} onPageChange={setCurrentPage}
           activeFieldId={selectedField || hoveredField} />
```

### What each piece does

**`usePDFHighlighting(jobId, partName?)`**
- Fetches `/text-index` once per job/part with React Query (`staleTime: Infinity`, 1h cache).
- `indexedFieldKeys` = sorted union of `fields` and `region_fields` keys. Colour = index in
  this sorted list mod 8 → stable colours across renders and between row dot and box.
- `activeField = selectedField || hoveredField` (a click "pins"; hover previews).
  `selectField(k)` toggles (click again to clear).
- `highlightPage` = first page of the active field (text match, else region match) → the
  parent flips the viewer there.
- `getHighlightsForPDF()` → `HighlightItem[]`: for each field, **one item per region
  polygon** (with `page`), else one item per unique text value (no page; searched on the
  visible page). With `showAll`, every indexed field is returned and the active one is
  flagged `isSelected`.
- Palette: `#3b82f6 #22c55e #f97316 #a855f7 #ec4899 #14b8a6 #f59e0b #6366f1` borders,
  transparent fill; the selected box gets a 15% tint of its colour and a pulse.

**`PDFViewer`**
- Renders one `react-pdf` `<Page>` (or a continuous stack for a page range), width from a
  `ResizeObserver` on the container (`clientWidth - 100`, clamped 400–1200px).
- Zoom 0.5–3× via buttons (±0.25) or Ctrl/Cmd+wheel (±0.15, 50ms throttle, native
  non-passive listener so `preventDefault` works). The page is scaled with CSS
  `transform: scale()` from the centre, and the wrapper gets padding
  `(scale-1)·width·0.7` vertical / `·0.5` horizontal so the scaled page can be scrolled to
  every edge. Drag-to-pan when zoomed (> 1×). Rotate 90°. Download. Floating pager.
  Thumbnail strip (100px pages) that scrolls the active thumb into view.
- **Per-page filtering**: polygon highlights carry `page`; only those for `currentPage`
  are passed to the overlay. Text highlights have no page and are searched on whatever
  page is shown.
- After each text-layer render (`onRenderTextLayerSuccess`) and on page/zoom change (100ms
  later) it re-reads the `.react-pdf__Page` element and hands it to the overlay.
- **Auto-scroll to the box**: when the overlay reports boxes, `handleHighlightBoxesReady`
  computes the first box's position inside the scroll container —
  `pageRect.top − containerRect.top + box.y·scale + scrollTop` (same for x) — and
  `scrollTo({ top: thatY − viewportH/2 + boxH·scale/2, left: …, behavior: 'smooth' })`,
  i.e. the box lands in the centre. It scrolls **once per active field**: the key
  `activeFieldId` is remembered in a ref and cleared when the active field changes, so
  re-renders, hover jitter or zoom don't keep yanking the view.
- `continuous` mode: an `IntersectionObserver` (thresholds .25/.5/.75) tracks the most
  visible page; programmatic scrolls suppress it for 400ms to avoid fighting.

**`HighlightOverlay`**
- Waits 200ms (and re-runs on any text-layer DOM mutation via `MutationObserver`) so it
  measures a finished text layer.
- Positions an absolutely placed container exactly over `.react-pdf__Page__textContent`
  (offsets divided by `scale`, because the page is CSS-scaled: measured client rects are
  scaled, overlay coordinates must not be).
- **Polygon path**: `x = min(polygon.x)·layerWidth`, `y = min(polygon.y)·layerHeight`,
  width/height from max−min. Exact and fast.
- **Text fallback** (`findTextBounds`): search patterns = the value, or for numbers all
  variants (`35400`, `35,400`, `35400.00`, `35,400.00`, 1-decimal forms). Pass 1: any
  text-layer `<span>` containing the pattern (case-insensitive) → its rect. Pass 2: join
  all spans' text, find the pattern across span boundaries (patterns ≥ 3 chars), union the
  rects of overlapping spans. Values < 2 chars are skipped.
- Each box is drawn 2px larger on every side with a 2px solid border in the field colour,
  radius 3px, `pointer-events: none`, z-index 2 (above the canvas and text layer).

**`DrawOverlay`** (optional editing): full-page crosshair layer (z 30) with pointer
capture; drag draws a dashed blue rectangle; on release (if > 0.5% of the page in both
directions) emits `{ page, polygon }` in normalized 0–1 TL/TR/BR/BL. The parent stores
it as pending geometry for the selected field, shows it as a highlight, and PATCHes it on save.

**Results panel conventions** (from the source app)
- Parent rows (`buyer`) resolve hover/click to their first indexed child (`buyer.name` or
  `items[0]…`) so objects and tables are clickable too.
- Each row shows a small dot in the field's colour; rows without a location are dimmed
  and not interactive.
- Manual page navigation (pager, thumbnails) clears the selection so the selected field
  can't snap the view back.
- Hide `ref_id` from displayed data: treat `{value, ref_id}` as a single value everywhere
  (display, export, edit).

---

## 5. Gotchas

- **Line alignment is everything.** If `markdown` lines and `regions` drift (a provider
  drops blank lines, merges lines), every `ref_id` lands on the wrong box. Keep blank-line
  placeholders; never re-wrap OCR text before annotating.
- **Index raw text, prompt annotated text.** Offsets in `fields` must come from text
  without `P{n}_L{k} :` prefixes.
- **Segments use global page numbers.** When indexing a page slice, shift text matches
  with `offset_text_index_pages(index_data, start_page - 1)` (region pages already carry
  global `page.index`).
- **Scanned PDFs have no text layer**: the text fallback finds nothing; only polygons
  work, so OCR geometry is required for scans.
- **Short / ambiguous values** (single digits, "Yes") are why `ref_id` exists; without it
  they're skipped or matched strictly (standalone digit only).
- **Scale math**: measure with `getBoundingClientRect()` but divide by `scale` for
  anything positioned inside the scaled page; multiply by `scale` when converting back to
  scroll-container coordinates.
- **pdf.js worker mismatch** ("API version does not match Worker version"): recopy the
  worker from the installed `pdfjs-dist`.
- **Many fields in "show all"**: colours repeat every 8; that's fine — the selected one is
  tinted and pulses.
- Non-PDF inputs: images can be converted to single-page PDFs on upload (the polygons are
  relative, so they still line up); Excel gets a separate grid viewer without boxes.

---

## 6. Rebuild checklist

- [ ] OCR returns line-aligned `markdown` + normalized `regions` per page
- [ ] LLM gets annotated text + `prompt_addendum.md`; returns `{value, ref_id}` leaves
- [ ] `sanitize_extracted_ref_ids` → `build_highlight_record` → persist `final_response`
- [ ] `/text-index` and `/document` endpoints with auth
- [ ] pdf.js worker in `/public`, text layer CSS imported, viewer client-only
- [ ] `usePDFHighlighting` + `PDFViewer` wired: hover → preview, click → pin, page follows
      `highlightPage`, `activeFieldId` passed for scroll-once behaviour
- [ ] Row dots use the same sorted-key colour index as boxes
- [ ] Test: a field with `ref_id`, one without (value search), a number in a different
      format, a multi-line address, a field on page 2+, zoomed 2× (box still aligned and
      centred), scanned page (polygons only)
