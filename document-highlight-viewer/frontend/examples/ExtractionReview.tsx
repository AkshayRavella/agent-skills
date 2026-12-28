"use client";

/**
 * Minimal two-pane review screen: extracted fields on the left, the PDF on the right.
 * Hover a field -> its box appears and the viewer jumps to its page and scrolls it into
 * the centre. Click -> the box sticks (and pulses) until clicked again.
 *
 * Distilled from the source app's extraction-results.tsx (which adds editing, segments,
 * tables, barcodes and signatures on top of exactly this wiring).
 */

import { useCallback, useEffect, useMemo, useState } from "react";
import { PDFViewer } from "../components/pdf-viewer";
import { usePDFHighlighting, HIGHLIGHT_BORDER_COLORS } from "../hooks/use-pdf-highlighting";
import { getDocumentBlob } from "../lib/text-index-api";
import "../styles/highlight.css";

type Leaf = { path: string; label: string; value: string };

/** True for LLM ``{ value, ref_id? }`` leaves: show them as one field, not two rows. */
function isValueRef(o: unknown): o is { value?: unknown; ref_id?: unknown } {
  if (!o || typeof o !== "object" || Array.isArray(o)) return false;
  const keys = Object.keys(o);
  return keys.includes("value") && keys.every((k) => k === "value" || k === "ref_id");
}

/** Flatten extracted data to the same paths the backend indexes: ``buyer.name``, ``items[0].qty``. */
function flatten(data: Record<string, unknown>, prefix = ""): Leaf[] {
  const out: Leaf[] = [];
  for (const [k, v] of Object.entries(data)) {
    const path = prefix ? `${prefix}.${k}` : k;
    if (isValueRef(v)) out.push({ path, label: path, value: String(v.value ?? "") });
    else if (Array.isArray(v)) {
      v.forEach((item, i) => {
        const p = `${path}[${i}]`;
        if (item && typeof item === "object") out.push(...flatten(item as Record<string, unknown>, p));
        else out.push({ path: p, label: p, value: String(item ?? "") });
      });
    } else if (v && typeof v === "object") out.push(...flatten(v as Record<string, unknown>, path));
    else out.push({ path, label: path, value: String(v ?? "") });
  }
  return out;
}

export function ExtractionReview({ jobId, extracted, fileName }: {
  jobId: string;
  extracted: Record<string, unknown>;
  fileName?: string;
}) {
  const [file, setFile] = useState<Blob | null>(null);
  const [currentPage, setCurrentPage] = useState(1);

  useEffect(() => {
    let alive = true;
    getDocumentBlob(jobId).then((b) => alive && setFile(b)).catch(() => alive && setFile(null));
    return () => { alive = false; };
  }, [jobId]);

  const {
    indexedFieldKeys, selectedField, hoveredField, highlightPage,
    selectField, hoverField, hasHighlights, getHighlightsForPDF, showAll, toggleShowAll, isLoading,
  } = usePDFHighlighting(jobId);

  // Jump to the page of the field being hovered/selected
  useEffect(() => {
    if (highlightPage) setCurrentPage((p) => (p === highlightPage ? p : highlightPage));
  }, [highlightPage]);

  // Parent rows (e.g. "buyer") resolve to their first indexed child ("buyer.name")
  const resolveKey = useCallback((key: string): string | null => {
    if (hasHighlights(key)) return key;
    return indexedFieldKeys.find((k) => k.startsWith(`${key}.`) || k.startsWith(`${key}[`)) ?? null;
  }, [hasHighlights, indexedFieldKeys]);

  // Same colour index the hook uses for the box, so row dot == box border
  const colorFor = useCallback((key: string) => {
    const i = indexedFieldKeys.indexOf(key);
    return HIGHLIGHT_BORDER_COLORS[(i < 0 ? 0 : i) % HIGHLIGHT_BORDER_COLORS.length];
  }, [indexedFieldKeys]);

  // Manual paging takes control back from the selected field
  const onPageChange = useCallback((page: number) => {
    setCurrentPage(page);
  }, []);

  const leaves = useMemo(() => flatten(extracted), [extracted]);
  const highlights = getHighlightsForPDF();

  return (
    <div style={{ display: "grid", gridTemplateColumns: "minmax(320px, 420px) 1fr", height: "100%" }}>
      <aside style={{ overflowY: "auto", borderRight: "1px solid rgba(0,0,0,.08)" }}>
        <div style={{ display: "flex", justifyContent: "space-between", padding: "12px 16px" }}>
          <strong>Extracted fields</strong>
          <button type="button" onClick={toggleShowAll}>{showAll ? "Hide all boxes" : "Show all boxes"}</button>
        </div>
        {isLoading && <p style={{ padding: 16 }}>Loading highlights…</p>}
        {leaves.map((leaf) => {
          const key = resolveKey(leaf.path);
          const active = key && (selectedField === key || hoveredField === key);
          return (
            <div
              key={leaf.path}
              className={`field-row-highlightable${selectedField === key ? " field-row-selected" : ""}`}
              style={{ display: "flex", gap: 10, alignItems: "baseline", padding: "8px 16px", opacity: key ? 1 : 0.6 }}
              onMouseEnter={() => key && hoverField(key)}
              onMouseLeave={() => hoverField(null)}
              onClick={() => key && selectField(key)}
              title={key ? "Show in document" : "Not located in the document"}
            >
              <span style={{ width: 8, height: 8, borderRadius: 4, flexShrink: 0, background: key ? colorFor(key) : "transparent", outline: active ? `2px solid ${colorFor(key!)}` : "none", outlineOffset: 2 }} />
              <span style={{ minWidth: 0, flex: 1 }}>
                <span style={{ display: "block", fontSize: 12, opacity: 0.6 }}>{leaf.label}</span>
                <span style={{ display: "block", fontWeight: 500 }}>{leaf.value || "—"}</span>
              </span>
            </div>
          );
        })}
      </aside>

      <PDFViewer
        file={file}
        fileName={fileName}
        highlights={highlights}
        initialPage={currentPage || highlightPage || undefined}
        onPageChange={onPageChange}
        activeFieldId={selectedField || hoveredField}
        scrollToHighlight
      />
    </div>
  );
}
