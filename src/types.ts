export interface Comment {
  id: string;
  author: string;
  text: string;
  date: string;
  pageIndex: number;
  x: number; // percentage from left
  y: number; // percentage from top
  replies?: Comment[];
}

export interface Highlight {
  id: string;
  pageIndex: number;
  text: string;
  startIndex: number;
  endIndex: number;
  color: string; // Tailwind bg-yellow-300 / highlight colors
}

export interface Drawing {
  id: string;
  pageIndex: number;
  points: { x: number; y: number }[]; // array of coordinate percentages
  color: string;
  brushSize: number;
}

export interface Stamp {
  id: string;
  pageIndex: number;
  text: string;
  type: 'APPROVED' | 'DRAFT' | 'CONFIDENTIAL' | 'URGENT';
  x: number;
  y: number;
}

export interface Signature {
  id: string;
  pageIndex: number;
  signerName: string;
  signerEmail: string;
  date: string;
  svgPath?: string; // fallback or custom drawn path
  color?: string;
  fontStyle?: string;
  x: number;
  y: number;
  isUsbToken?: boolean;
  usbTokenDetails?: {
    certSubject: string;
    serialNumber: string;
    issuer: string;
    signingTime: string;
    organization: string;
  };
}

export interface PDFAnnotation {
  comments: Comment[];
  highlights: Highlight[];
  drawings: Drawing[];
  stamps: Stamp[];
  signatures: Signature[];
}

export interface PDFPage {
  pageNumber: number;
  title: string;
  content: string;
  tableData?: {
    headers: string[];
    rows: string[][];
  };
  hasChart?: boolean;
  chartType?: 'revenue' | 'expenses';
}

export interface WatermarkSettings {
  text: string;
  color: string;
  opacity: number; // decimal from 0 to 1
  rotation: number; // degrees, e.g., -30
  fontSize: number; // px, e.g., 40
}

export interface PDFDoc {
  id: string;
  fileTitle: string;
  fileSize: string;
  dateModified: string;
  isStarred: boolean;
  pagesCount: number;
  category: 'recent' | 'starred' | 'cloud' | 'trash';
  pages: PDFPage[];
  annotations: PDFAnnotation;
  watermark?: WatermarkSettings;
}

export interface Message {
  role: 'user' | 'model' | 'system';
  parts: { text: string }[];
}
