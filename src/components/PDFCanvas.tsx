import React, { useRef, useState } from 'react';
import { 
  MessageSquare, User, Calendar, Trash2, CheckCircle2, AlertCircle, Award, 
  Lock, Check, Square
} from 'lucide-react';
import { PDFDoc, PDFPage, Comment, Highlight, Drawing, Stamp, Signature } from '../types';
import { ToolType } from './RibbonToolbar';

interface PDFCanvasProps {
  doc: PDFDoc;
  currentPageIndex: number;
  onPageChange: (index: number) => void;
  zoomLevel: number;
  rotationAngle: number;
  activeTool: ToolType;
  stampType: 'APPROVED' | 'DRAFT' | 'CONFIDENTIAL' | 'URGENT';
  onAddComment: (pageIndex: number, text: string, x: number, y: number) => void;
  onAddHighlight: (pageIndex: number, text: string, start: number, end: number) => void;
  onAddDrawing: (pageIndex: number, drawing: Drawing) => void;
  onAddStamp: (pageIndex: number, stamp: Stamp) => void;
  onAddSignature: (pageIndex: number, signature: Signature) => void;
  onDeleteAnnotation: (type: 'comment' | 'highlight' | 'drawing' | 'stamp' | 'signature', id: string) => void;
}

export default function PDFCanvas({
  doc,
  currentPageIndex,
  onPageChange,
  zoomLevel,
  rotationAngle,
  activeTool,
  stampType,
  onAddComment,
  onAddHighlight,
  onAddDrawing,
  onAddStamp,
  onAddSignature,
  onDeleteAnnotation
}: PDFCanvasProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const pageRefs = useRef<(HTMLDivElement | null)[]>([]);

  // Local drawing track state
  const [isDrawing, setIsDrawing] = useState(false);
  const [activeDrawingPoints, setActiveDrawingPoints] = useState<{ x: number; y: number }[]>([]);
  const [drawingPageIndex, setDrawingPageIndex] = useState<number | null>(null);

  // Floating sticky-note dialog state
  const [showCommentModal, setShowCommentModal] = useState<{ pageIndex: number; x: number; y: number } | null>(null);
  const [newCommentText, setNewCommentText] = useState('');

  // Local state for searching text in PDF
  const [searchPhrase, setSearchPhrase] = useState('');
  
  // Calculate style dimensions based on zoom
  const baseWidth = 680; // Standard 680px portrait page structure
  const pageStyle = {
    width: `${(baseWidth * zoomLevel) / 100}px`,
    transform: `rotate(${rotationAngle}deg)`,
    transition: 'transform 0.2s ease, width 0.1s ease',
  };

  // Convert client cursor coordinates to page percentage offset
  const getPagePercentCoords = (e: React.MouseEvent<HTMLDivElement>, pageIndex: number) => {
    const pageEl = pageRefs.current[pageIndex];
    if (!pageEl) return { x: 0, y: 0 };
    const rect = pageEl.getBoundingClientRect();
    
    // We adjust for rotation if needed, but for annotations, we match client relative offset
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    return { x: Math.max(0, Math.min(100, x)), y: Math.max(0, Math.min(100, y)) };
  };

  // Handle Page Click for dropping stamps, signatures, or notes
  const handlePageClick = (e: React.MouseEvent<HTMLDivElement>, pageIndex: number) => {
    if (activeTool === 'hand' || activeTool === 'draw') return;

    // Retrieve target percentage
    const { x, y } = getPagePercentCoords(e, pageIndex);

    if (activeTool === 'stamp') {
      const newStamp: Stamp = {
        id: `stamp-${Date.now()}`,
        pageIndex,
        text: stampType === 'APPROVED' ? 'ĐÃ PHÊ DUYỆT' : stampType === 'DRAFT' ? 'BẢN NHÁP' : stampType === 'URGENT' ? 'CỰC KHẨN' : 'BẢN MẬT',
        type: stampType,
        x,
        y,
      };
      onAddStamp(pageIndex, newStamp);
    } 
    else if (activeTool === 'signature') {
      const now = new Date();
      const formatTime = `${now.getDate()}/${now.getMonth() + 1}/${now.getFullYear()} ${now.getHours()}:${now.getMinutes()} UTC`;
      const newSig: Signature = {
        id: `sig-${Date.now()}`,
        pageIndex,
        signerName: "Nguyễn Quốc Quyết (CEO)",
        signerEmail: "vanqn95@gmail.com",
        date: formatTime,
        x,
        y,
      };
      onAddSignature(pageIndex, newSig);
    } 
    else if (activeTool === 'selectText') {
      // In Microsoft office style PDF viewer, double clicking or simple click can also pop sticky outline.
      // We'll trigger Comment creation modal here
      setShowCommentModal({ pageIndex, x, y });
    }
  };

  // DRAWING TOOLS MOUSE EVENTS
  const handleMouseDown = (e: React.MouseEvent<HTMLDivElement>, pageIndex: number) => {
    if (activeTool !== 'draw') return;
    setIsDrawing(true);
    setDrawingPageIndex(pageIndex);
    const { x, y } = getPagePercentCoords(e, pageIndex);
    setActiveDrawingPoints([{ x, y }]);
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>, pageIndex: number) => {
    if (!isDrawing || activeTool !== 'draw' || drawingPageIndex !== pageIndex) return;
    const { x, y } = getPagePercentCoords(e, pageIndex);
    setActiveDrawingPoints(prev => [...prev, { x, y }]);
  };

  const handleMouseUp = (pageIndex: number) => {
    if (!isDrawing || activeTool !== 'draw') return;
    setIsDrawing(false);
    
    if (activeDrawingPoints.length > 2 && drawingPageIndex !== null) {
      const newDrawing: Drawing = {
        id: `draw-${Date.now()}`,
        pageIndex: drawingPageIndex,
        points: activeDrawingPoints,
        color: '#3b82f6', // beautiful brand blue ink
        brushSize: 3,
      };
      onAddDrawing(drawingPageIndex, newDrawing);
    }
    
    setActiveDrawingPoints([]);
    setDrawingPageIndex(null);
  };

  const handleSaveComment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!showCommentModal || !newCommentText.trim()) return;
    onAddComment(
      showCommentModal.pageIndex,
      newCommentText,
      showCommentModal.x,
      showCommentModal.y
    );
    setShowCommentModal(null);
    setNewCommentText('');
  };

  const jumpToPage = (index: number) => {
    onPageChange(index);
    const targetPage = pageRefs.current[index];
    if (targetPage) {
      targetPage.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <div className="flex-1 bg-slate-700/15 flex flex-col overflow-hidden h-full">
      {/* INTERNAL DOCUMENT METADATA STICKY BAR */}
      <div className="h-10 bg-white border-b border-slate-200 px-6 flex items-center justify-between shadow-2xs font-sans shrink-0">
        <div className="flex items-center space-x-3 text-xs">
          <span className="font-bold text-slate-800 line-clamp-1">{doc.fileTitle}</span>
          <span className="text-slate-300">|</span>
          <span className="text-slate-500">{doc.pagesCount} Trang</span>
          <span className="text-slate-300">|</span>
          <span className="text-slate-500">Thu phóng: {zoomLevel}%</span>
        </div>

        {/* Text Filter Search */}
        <div className="flex items-center space-x-2">
          <div className="relative">
            <input
              id="canvas-search-box"
              type="text"
              placeholder="Bộ lọc văn bản nhanh..."
              value={searchPhrase}
              onChange={(e) => setSearchPhrase(e.target.value)}
              className="px-2 py-0.5 pr-6 border border-slate-200 rounded text-[11px] placeholder-slate-400 focus:outline-none focus:border-red-500 font-semibold w-40 text-slate-700"
            />
            {searchPhrase && (
              <button 
                onClick={() => setSearchPhrase('')}
                className="absolute right-1 text-slate-400 hover:text-slate-600 text-[10px] top-1 px-1"
              >
                ✕
              </button>
            )}
          </div>
          {searchPhrase && (
            <span className="text-[10px] text-red-600 font-bold bg-red-50 px-2 py-0.5 rounded border border-red-100">
              Định vị từ khóa
            </span>
          )}
        </div>
      </div>

      {/* CORE PDF PAPER STREAM CANVAS */}
      <div 
        ref={containerRef}
        className="flex-1 overflow-y-auto p-8 flex flex-col items-center gap-8 scrollbar-thin scroll-smooth select-text"
      >
        {doc.pages.map((page, pageIndex) => {
          const isPageFocused = pageIndex === currentPageIndex;
          
          // Filter page annotations
          const pageComments = doc.annotations.comments.filter(c => c.pageIndex === pageIndex);
          const pageHighlights = doc.annotations.highlights.filter(h => h.pageIndex === pageIndex);
          const pageDrawings = doc.annotations.drawings.filter(d => d.pageIndex === pageIndex);
          const pageStamps = doc.annotations.stamps.filter(s => s.pageIndex === pageIndex);
          const pageSignatures = doc.annotations.signatures.filter(s => s.pageIndex === pageIndex);

          return (
            <div
              key={page.pageNumber}
              ref={(el) => { pageRefs.current[pageIndex] = el; }}
              onMouseEnter={() => {
                if (currentPageIndex !== pageIndex) onPageChange(pageIndex);
              }}
              onClick={(e) => handlePageClick(e, pageIndex)}
              onMouseDown={(e) => handleMouseDown(e, pageIndex)}
              onMouseMove={(e) => handleMouseMove(e, pageIndex)}
              onMouseUp={() => handleMouseUp(pageIndex)}
              style={pageStyle}
              className={`bg-white shadow-lg border relative transition-shadow duration-300 font-sans break-words select-text ${
                isPageFocused 
                  ? 'border-red-500 ring-2 ring-red-500/15 shadow-red-500/5 shadow-xl' 
                  : 'border-slate-200 shadow-slate-300/60 shadow-md'
              }`}
            >
              {/* PAGE MAIN ASPECT RATIO CARRIER */}
              {/* We provide A4 ratio: 1:1.414 padding bottom */}
              <div 
                className="relative p-12 select-text" 
                style={{ minHeight: `${(baseWidth * 1.414 * zoomLevel) / 100}px` }}
              >
                {/* SVG INTERACTIVES DRAWING CANVAS VIEW - OVERLAY */}
                <svg className="absolute inset-0 w-full h-full pointer-events-none z-10">
                  {/* Render existing persistent drawings */}
                  {pageDrawings.map((drawing) => {
                    if (drawing.points.length < 2) return null;
                    const pathString = drawing.points
                      .map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x}% ${p.y}%`)
                      .join(' ');
                    
                    return (
                      <path
                        key={drawing.id}
                        d={pathString}
                        stroke={drawing.color}
                        strokeWidth={drawing.brushSize}
                        fill="none"
                        className="pointer-events-auto cursor-crosshair stroke-blue-500 hover:stroke-rose-600 hover:stroke-[4px] transition-all"
                        onClick={(e) => {
                          // Allow deleting drawing on clicking it with Erase tool active
                          if (activeTool === 'erase') {
                            e.stopPropagation();
                            onDeleteAnnotation('drawing', drawing.id);
                          }
                        }}
                      />
                    );
                  })}

                  {/* Render active dragging path representation */}
                  {isDrawing && drawingPageIndex === pageIndex && activeDrawingPoints.length > 1 && (
                    <path
                      d={activeDrawingPoints
                        .map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x}% ${p.y}%`)
                        .join(' ')}
                      stroke="#3b82f6"
                      strokeWidth={3}
                      fill="none"
                    />
                  )}
                </svg>

                {/* PDF CONTENT TEXT ZONE */}
                <div className="space-y-6 select-text text-slate-800 leading-relaxed font-sans">
                  {/* Title of Document Page */}
                  <div className="border-b border-slate-200 pb-3 flex items-center justify-between select-text">
                    <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">FOXIT OFFICE WORKSPACE</span>
                    <span className="text-xs font-bold text-slate-500">{page.title}</span>
                  </div>

                  {/* Body Content Blocks with optional textual search highlight */}
                  <div className="text-justify text-sm space-y-4 font-normal select-text whitespace-pre-line tracking-wide">
                    {page.content.split('\n\n').map((para, paraIdx) => {
                      // Text Search custom matching
                      if (searchPhrase && para.toLowerCase().includes(searchPhrase.toLowerCase())) {
                        const parts = para.split(new RegExp(`(${searchPhrase})`, 'gi'));
                        return (
                          <p key={paraIdx} className="leading-relaxed select-text">
                            {parts.map((part, ptIdx) => 
                              part.toLowerCase() === searchPhrase.toLowerCase() ? (
                                <mark key={ptIdx} className="bg-yellow-300 font-bold px-0.5 rounded text-slate-900 border border-yellow-400">
                                  {part}
                                </mark>
                              ) : part
                            )}
                          </p>
                        );
                      }

                      return <p key={paraIdx} className="leading-relaxed select-text">{para}</p>;
                    })}
                  </div>

                  {/* Render Tabular Data If Exists */}
                  {page.tableData && (
                    <div className="mt-4 border border-slate-200 rounded-lg overflow-hidden shadow-xs text-xs select-text">
                      <table className="w-full text-left border-collapse select-text">
                        <thead>
                          <tr className="bg-slate-100 text-slate-700 font-bold select-text">
                            {page.tableData.headers.map((hdr, hIdx) => (
                              <th key={hIdx} className="p-3 border-b border-slate-200 select-text">{hdr}</th>
                            ))}
                          </tr>
                        </thead>
                        <tbody className="select-text">
                          {page.tableData.rows.map((row, rIdx) => (
                            <tr key={rIdx} className="hover:bg-slate-50/70 border-b border-slate-100 transition-colors select-text">
                              {row.map((cell, cIdx) => (
                                <td key={cIdx} className="p-3 font-semibold select-text">{cell}</td>
                              ))}
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}

                  {/* Render Custom High-Fidelity SVG Charts If Specified */}
                  {page.hasChart && (
                    <div className="mt-6 p-4 bg-slate-50 rounded-xl border border-slate-100 text-center select-none">
                      <h4 className="text-xs font-bold text-slate-600 uppercase tracking-widest mb-3">
                        {page.chartType === 'revenue' ? 'Biểu Đồ Trực Quan Doanh Thu Phân Khúc' : 'Sơ Đồ Cơ Cấu Chi Phí Q1/2026'}
                      </h4>

                      {page.chartType === 'revenue' ? (
                        /* Dual Bar Chart */
                        <div className="h-56 w-full flex items-end justify-around px-8 pt-4 relative">
                          <div className="absolute left-0 top-0 bottom-0 flex flex-col justify-between text-[9px] text-slate-400 font-bold border-r border-slate-200 pr-2 pb-6">
                            <span>800 tỷ</span>
                            <span>400 tỷ</span>
                            <span>0 tỷ</span>
                          </div>

                          {/* Segments */}
                          <div className="flex flex-col items-center gap-1.5 z-10">
                            <div className="flex items-end gap-2.5">
                              <div className="w-6 bg-slate-300 rounded-t h-32 hover:opacity-85" title="Q1/2025: 520T"></div>
                              <div className="w-6 bg-emerald-500 rounded-t h-40 hover:opacity-85 shadow h-40" title="Q1/2026: 640T"></div>
                            </div>
                            <span className="text-[10px] font-bold text-slate-500 mt-1">Khách bay</span>
                          </div>

                          <div className="flex flex-col items-center gap-1.5 z-10">
                            <div className="flex items-end gap-2.5">
                              <div className="w-6 bg-slate-300 rounded-t h-20 hover:opacity-85" title="Q1/2025: 310T"></div>
                              <div className="w-6 bg-emerald-500 rounded-t h-28 hover:opacity-85 shadow h-28" title="Q1/2026: 380T"></div>
                            </div>
                            <span className="text-[10px] font-bold text-slate-500 mt-1">Lữ hành</span>
                          </div>

                          <div className="flex flex-col items-center gap-1.5 z-10">
                            <div className="flex items-end gap-2.5">
                              <div className="w-6 bg-slate-300 rounded-t h-12 hover:opacity-85" title="Q1/2025: 120T"></div>
                              <div className="w-6 bg-red-400 rounded-t h-10 hover:opacity-85 shadow h-10" title="Q1/2026: 110T"></div>
                            </div>
                            <span className="text-[10px] font-bold text-slate-500 mt-1">Đại lý vé</span>
                          </div>

                          <div className="flex flex-col items-center gap-1.5 z-10">
                            <div className="flex items-end gap-2.5">
                              <div className="w-6 bg-slate-300 rounded-t h-14 hover:opacity-85" title="Q1/2025: 130T"></div>
                              <div className="w-6 bg-emerald-500 rounded-t h-18 hover:opacity-85 shadow h-18" title="Q1/2026: 150T"></div>
                            </div>
                            <span className="text-[10px] font-bold text-slate-500 mt-1">Vận tải</span>
                          </div>

                          {/* Legend */}
                          <div className="absolute right-4 top-0 flex items-center gap-3 text-[10px] font-semibold text-slate-500 bg-white p-2 border border-slate-200 rounded-md">
                            <span className="flex items-center gap-1"><span className="w-2 h-2 bg-slate-300 rounded-xs"></span> Q1/2025</span>
                            <span className="flex items-center gap-1"><span className="w-2 h-2 bg-emerald-500 rounded-xs"></span> Q1/2026</span>
                          </div>
                        </div>
                      ) : (
                        /* Expenses Circular Ring Graph Styled in Blocks */
                        <div className="py-4 space-y-2.5 px-4 font-semibold text-xs">
                          {/* Item 1 */}
                          <div className="flex items-center justify-between text-slate-700">
                            <div className="flex items-center gap-2">
                              <span className="w-3 h-3 bg-red-500 rounded-full"></span>
                              <span>Nhiên liệu bay Jet A1 (35.7%)</span>
                            </div>
                            <span>320 Tỷ VNĐ</span>
                          </div>
                          <div className="w-full bg-slate-200 h-2.5 rounded-full overflow-hidden">
                            <div className="bg-red-500 h-full rounded-full" style={{ width: '35.7%' }}></div>
                          </div>

                          {/* Item 2 */}
                          <div className="flex items-center justify-between text-slate-700">
                            <div className="flex items-center gap-2">
                              <span className="w-3 h-3 bg-amber-500 rounded-full"></span>
                              <span>Lương & Nhân sự (24.6%)</span>
                            </div>
                            <span>220 Tỷ VNĐ</span>
                          </div>
                          <div className="w-full bg-slate-200 h-2.5 rounded-full overflow-hidden">
                            <div className="bg-amber-500 h-full rounded-full" style={{ width: '24.6%' }}></div>
                          </div>

                          {/* Item 3 */}
                          <div className="flex items-center justify-between text-slate-700">
                            <div className="flex items-center gap-2">
                              <span className="w-3 h-3 bg-sky-500 rounded-full"></span>
                              <span>Thuê tàu & Khấu hao (16.7%)</span>
                            </div>
                            <span>150 Tỷ VNĐ</span>
                          </div>
                          <div className="w-full bg-slate-200 h-2.5 rounded-full overflow-hidden">
                            <div className="bg-sky-500 h-full rounded-full" style={{ width: '16.7%' }}></div>
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                </div>

                {/* ==================== FLOATING ANNOTATIONS ==================== */}

                {/* 1. Comments/Sticky Yellow Indicators */}
                {pageComments.map((comment) => (
                  <div
                    key={comment.id}
                    id={`annotation-comment-${comment.id}`}
                    style={{ left: `${comment.x}%`, top: `${comment.y}%` }}
                    className="absolute z-30 group cursor-pointer"
                  >
                    <div className="relative">
                      {/* Sticky Icon */}
                      <div className="p-1 px-1.5 bg-yellow-400 border border-yellow-500 rounded-md text-amber-950 font-bold text-xs shadow hover:scale-110 hover:bg-yellow-300 transition-all">
                        <MessageSquare className="w-4.5 h-4.5 fill-yellow-900/10" />
                      </div>

                      {/* Tooltip detail pane on hover */}
                      <div className="absolute top-8 left-0 hidden group-hover:block bg-yellow-50 border border-yellow-200 p-3.5 rounded-xl text-xs w-64 shadow-xl z-50 text-slate-800 space-y-1.5 transition-all">
                        <div className="flex items-center justify-between font-bold text-[10px] text-yellow-800 border-b border-yellow-100 pb-1">
                          <span className="flex items-center gap-1">
                            <User className="w-2.5 h-2.5" />
                            {comment.author}
                          </span>
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              onDeleteAnnotation('comment', comment.id);
                            }}
                            className="p-1 hover:bg-yellow-200 rounded text-slate-400 hover:text-red-600 transition-colors cursor-pointer"
                            title="Xóa nhận xét"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                        <p className="font-semibold leading-relaxed">{comment.text}</p>
                        
                        {comment.replies && comment.replies.map(reply => (
                          <div key={reply.id} className="pl-2 border-l-2 border-yellow-300 bg-yellow-100/40 p-1.5 rounded mt-1">
                            <p className="font-bold text-[9px] text-slate-500">{reply.author.split(' ')[0]}:</p>
                            <p className="text-[11px] font-medium">{reply.text}</p>
                          </div>
                        ))}
                        
                        <div className="text-[9px] text-slate-400 text-right pt-1 pb-0">
                          {comment.date}
                        </div>
                      </div>
                    </div>
                  </div>
                ))}

                {/* 2. Office Stamps (Rotated boxes) */}
                {pageStamps.map((stamp) => {
                  let badgeColor = "border-emerald-600 text-emerald-600 bg-emerald-50 bg-opacity-70";
                  if (stamp.type === 'CONFIDENTIAL') badgeColor = "border-indigo-600 text-indigo-600 bg-indigo-50 bg-opacity-70";
                  if (stamp.type === 'URGENT') badgeColor = "border-rose-600 text-rose-600 bg-rose-50 bg-opacity-70 animate-pulse";
                  if (stamp.type === 'DRAFT') badgeColor = "border-amber-600 text-amber-600 bg-amber-50 bg-opacity-70";

                  return (
                    <div
                      key={stamp.id}
                      id={`annotation-stamp-${stamp.id}`}
                      style={{ left: `${stamp.x}%`, top: `${stamp.y}%` }}
                      className={`absolute z-20 border-4 border-double px-4 py-1.5 rounded font-black text-sm tracking-widest rotate-[-12deg] -translate-x-1/2 -translate-y-1/2 select-none group pointer-events-auto ${badgeColor}`}
                    >
                      <div className="relative">
                        {stamp.text}
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            onDeleteAnnotation('stamp', stamp.id);
                          }}
                          className="absolute -top-6 -right-2 hidden group-hover:flex p-1 bg-white border border-slate-200 hover:text-red-500 rounded-full shadow-md text-slate-400 transition-colors scale-75 cursor-pointer"
                          title="Gỡ bỏ con dấu"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  );
                })}

                {/* 3. Hand-drawn/Calligraphy Signatures (Beautiful handwritten script) */}
                {pageSignatures.map((sig) => (
                  <div
                    key={sig.id}
                    id={`annotation-sig-${sig.id}`}
                    style={{ left: `${sig.x}%`, top: `${sig.y}%` }}
                    className="absolute z-20 -translate-x-1/2 -translate-y-1/2 p-3 bg-blue-50/90 border border-blue-400 border-dashed rounded-lg flex flex-col min-w-[210px] text-xs font-serif shadow-md select-none group pointer-events-auto"
                  >
                    <div className="relative">
                      {/* Calligraphy mock text signature */}
                      <p className="text-blue-700 italic font-bold text-lg border-b border-blue-200 pb-1 font-signature select-none">
                        {sig.signerName.replace("Nguyễn ", "")}
                      </p>
                      
                      {/* Security Metadata */}
                      <div className="text-[8px] text-blue-500 font-mono space-y-0.5 mt-1">
                        <p className="font-bold flex items-center gap-1">
                          <Check className="w-3 h-3 text-emerald-500" />
                          Chữ ký số xác thực bởi Việt PDF
                        </p>
                        <p>Ký bởi: {sig.signerName}</p>
                        <p>Email: {sig.signerEmail}</p>
                        <p>Thời gian: {sig.date}</p>
                      </div>

                      {/* Delete Signature */}
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          onDeleteAnnotation('signature', sig.id);
                        }}
                        className="absolute -top-5 -right-3 hidden group-hover:flex p-1 bg-white border border-slate-200 hover:text-red-500 rounded-full shadow-md text-slate-400 transition-all scale-75 cursor-pointer"
                        title="Hủy ký tên"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>

      {/* DETAILED DIALOG FOR ADDING COMMENTS */}
      {showCommentModal && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-3xs flex items-center justify-center z-50 animate-fade-in">
          <form 
            onSubmit={handleSaveComment}
            className="bg-white p-5 rounded-xl border border-slate-200 shadow-xl w-80 space-y-4 text-left"
          >
            <div className="flex items-center gap-2 text-slate-700">
              <MessageSquare className="w-4.5 h-4.5 text-red-650" style={{ color: '#da251d' }} />
              <span className="font-extrabold text-sm uppercase tracking-wider text-slate-500">Thả Chú Thích Ghi Chú</span>
            </div>

            <textarea
              required
              rows={4}
              placeholder="Nhập nội dung nhận xét của bạn..."
              value={newCommentText}
              onChange={(e) => setNewCommentText(e.target.value)}
              className="w-full px-3 py-2 border border-slate-200 rounded-lg text-xs font-semibold text-slate-800 focus:outline-none focus:border-red-500 query-input resize-none"
            ></textarea>

            <div className="flex items-center justify-end space-x-2.5 text-xs">
              <button
                type="button"
                onClick={() => setShowCommentModal(null)}
                className="px-3.5 py-2 text-slate-500 hover:bg-slate-100 rounded-lg transition-colors font-semibold cursor-pointer"
              >
                Hủy
              </button>
              <button
                type="submit"
                className="px-4 py-2 bg-red-650 hover:bg-red-700 text-white font-bold rounded-lg transition-colors cursor-pointer"
                style={{ backgroundColor: '#da251d' }}
              >
                Lưu Nhận Xét
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
