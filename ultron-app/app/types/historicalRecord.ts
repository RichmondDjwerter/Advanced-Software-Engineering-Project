export interface OCRLine {
  text: string;
  x: number;
  y: number;
  width: number;
  height: number;
}

export type ProcessingStatus = "transcribing" | "translating" | "failed" | null;

export interface HistoricalRecord {
  id: string;
  name: string;
  image_filename?: string | null;
  description: string;
  extracted_text?: string | null;
  translated_text?: string | null;
  lines?: OCRLine[];
  image_width?: number | null;
  image_height?: number | null;
  detected_language?: string | null;
  transcription_revision?: number;
  /** set while OCR or translation of a new upload runs in the background */
  processing_status?: ProcessingStatus;
  created_at: string;
  updated_at: string;
}

export interface TranscriptionSnapshot {
  revision: number;
  extracted_text: string;
  translated_text?: string | null;
  lines?: OCRLine[];
  source: string;
  created_at: string;
  is_current?: boolean;
}
