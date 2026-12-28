/**
 * Contract + client for GET /api/extract/{jobId}/text-index (see backend/docviz/api_example.py).
 * Adjust API_BASE_URL / auth to match the host project.
 */

export const API_BASE_URL =
  (typeof process !== "undefined" && process.env?.NEXT_PUBLIC_API_URL) || "http://localhost:8000";

/** A text-layer match: where a value was found in the page's OCR text. */
export interface TextMatch {
  page: number;      // 1-indexed page number
  start: number;     // Character offset in page text
  end: number;       // Character offset end
  value: string;     // The matched text (what the overlay searches for in the PDF text layer)
  match_type: "exact" | "fuzzy" | "partial" | "number_format" | "region_exact" | string;
  confidence: number;
  polygon?: number[][];
}

/** A geometry match: a normalized 0–1 polygon on a page (preferred over TextMatch). */
export interface RegionMatch {
  page: number;           // 1-indexed page number
  value: string;
  polygon: number[][];    // [[x,y] TL, TR, BR, BL], each 0–1 relative to page width/height
  confidence: number;
  match_type: string;     // region_ref_id | region_exact | region_numeric | adi_labeled_field | user_drawn ...
}

export interface TextIndexResponse {
  success: boolean;
  /** field path ("buyer.name", "items[0].qty") -> text-layer matches */
  fields: Record<string, TextMatch[]>;
  /** field path -> polygon matches */
  region_fields?: Record<string, RegionMatch[]>;
  page_count: number;
  error?: string;
}

function authHeaders(): HeadersInit {
  // Replace with the host app's auth (MSAL, cookie, etc.)
  const token = typeof window !== "undefined" ? window.localStorage.getItem("token") : null;
  return token ? { Authorization: `Bearer ${token}` } : {};
}

export async function getJobTextIndex(jobId: string, partName?: string | null): Promise<TextIndexResponse> {
  const q = partName && partName.trim() ? `?part_name=${encodeURIComponent(partName.trim())}` : "";
  const res = await fetch(`${API_BASE_URL}/api/extract/${jobId}/text-index${q}`, { headers: authHeaders() });
  if (!res.ok) throw new Error(`Failed to load text index (${res.status})`);
  return res.json();
}

/** The original document as a Blob for <PDFViewer file={blob} />. */
export async function getDocumentBlob(jobId: string): Promise<Blob> {
  const res = await fetch(`${API_BASE_URL}/api/jobs/${jobId}/document`, { headers: authHeaders() });
  if (!res.ok) throw new Error(`Failed to fetch document (${res.status})`);
  return res.blob();
}
