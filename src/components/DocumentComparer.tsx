import React, { useState, useEffect, useRef } from 'react';
import { 
  ArrowLeft, ArrowLeftRight, GitCompare, FileText, CheckCircle2, 
  AlertCircle, Table, BarChart2, Link, Link2, Link2Off, RefreshCw, 
  Sparkles, Check, ChevronLeft, ChevronRight, MessageSquare, Info
} from 'lucide-react';
import { PDFDoc, PDFPage } from '../types';

interface DocumentComparerProps {
  docs: PDFDoc[];
  onClose: () => void;
  onOpenDoc: (docId: string) => void;
}

interface DiffLine {
  type: 'added' | 'removed' | 'unchanged';
  value: string;
}

// Longest Common Subsequence line-level diff with padding alignment
function alignLinesForDiff(linesA: string[], linesB: string[]): { diffA: DiffLine[], diffB: DiffLine[] } {
  const m = linesA.length;
  const n = linesB.length;
  
  // Initialize DP table
  const dp: number[][] = Array(m + 1).fill(0).map(() => Array(n + 1).fill(0));

  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      if (linesA[i - 1].trim() === linesB[j - 1].trim()) {
        dp[i][j] = dp[i - 1][j - 1] + 1;
      } else {
        dp[i][j] = Math.max(dp[i - 1][j], dp[i][j - 1]);
      }
    }
  }

  const diffA: DiffLine[] = [];
  const diffB: DiffLine[] = [];

  let i = m, j = n;
  while (i > 0 || j > 0) {
    if (i > 0 && j > 0 && linesA[i - 1].trim() === linesB[j - 1].trim()) {
      diffA.unshift({ type: 'unchanged', value: linesA[i - 1] });
      diffB.unshift({ type: 'unchanged', value: linesB[j - 1] });
      i--;
      j--;
    } else if (j > 0 && (i === 0 || dp[i][j - 1] >= dp[i - 1][j])) {
      diffA.unshift({ type: 'removed', value: '' }); // alignment spacer in Doc A
      diffB.unshift({ type: 'added', value: linesB[j - 1] });
      j--;
    } else {
      diffA.unshift({ type: 'removed', value: linesA[i - 1] });
      diffB.unshift({ type: 'added', value: '' }); // alignment spacer in Doc B
      i--;
    }
  }

  return { diffA, diffB };
}

// Find actual specific textual changes inside matching lines
function highlightInlineDiff(valA: string, valB: string) {
  if (!valA || !valB) return null;
  const wordsA = valA.split(/(\s+)/);
  const wordsB = valB.split(/(\s+)/);
  
  // If too different, don't do inline highlights
  if (Math.abs(wordsA.length - wordsB.length) > 10) return null;
  
  // Highlight different words
  const elementsA: React.ReactNode[] = [];
  const elementsB: React.ReactNode[] = [];
  
  const maxLen = Math.max(wordsA.length, wordsB.length);
  for (let idx = 0; idx < maxLen; idx++) {
    const wA = wordsA[idx] || '';
    const wB = wordsB[idx] || '';
    
    if (wA === wB) {
      if (wA) {
        elementsA.push(<span key={`a-${idx}`}>{wA}</span>);
        elementsB.push(<span key={`b-${idx}`}>{wB}</span>);
      }
    } else {
      if (wA) {
        elementsA.push(
          <span key={`a-${idx}`} className="bg-red-200 text-red-950 font-bold px-0.5 rounded border border-red-300">
            {wA}
          </span>
        );
      }
      if (wB) {
        elementsB.push(
          <span key={`b-${idx}`} className="bg-emerald-200 text-emerald-950 font-bold px-0.5 rounded border border-emerald-300">
            {wB}
          </span>
        );
      }
    }
  }
  
  return { elementsA, elementsB };
}

export default function DocumentComparer({ docs, onClose, onOpenDoc }: DocumentComparerProps) {
  const [docAId, setDocAId] = useState<string>('');
  const [docBId, setDocBId] = useState<string>('');
  
  // Toggle for synchronized scrolling
  const [syncScroll, setSyncScroll] = useState<boolean>(true);
  
  // Active page selection
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [viewMode, setViewMode] = useState<'single' | 'all'>('single');
  
  // AI summary simulation state
  const [isAnalyzing, setIsAnalyzing] = useState<boolean>(false);
  const [aiReport, setAiReport] = useState<string[] | null>(null);

  // References for scrolling sync
  const paneRefA = useRef<HTMLDivElement>(null);
  const paneRefB = useRef<HTMLDivElement>(null);
  
  const isScrollingRef = useRef<boolean>(false);

  // Auto initialize A and B
  useEffect(() => {
    if (docs.length >= 2) {
      setDocAId(docs[0].id);
      // Find modified report if exists, else load 2nd doc
      const modifiedDoc = docs.find(d => d.id === 'ban-thao-dieu-chinh');
      if (modifiedDoc) {
        setDocBId(modifiedDoc.id);
      } else {
        setDocBId(docs[1].id);
      }
    } else if (docs.length === 1) {
      setDocAId(docs[0].id);
    }
  }, [docs]);

  const docA = docs.find(d => d.id === docAId) || null;
  const docB = docs.find(d => d.id === docBId) || null;

  // Synchronization of scroll positions
  const handleScrollA = () => {
    if (!syncScroll || isScrollingRef.current) return;
    if (paneRefA.current && paneRefB.current) {
      isScrollingRef.current = true;
      paneRefB.current.scrollTop = paneRefA.current.scrollTop;
      paneRefB.current.scrollLeft = paneRefA.current.scrollLeft;
      setTimeout(() => {
        isScrollingRef.current = false;
      }, 50);
    }
  };

  const handleScrollB = () => {
    if (!syncScroll || isScrollingRef.current) return;
    if (paneRefA.current && paneRefB.current) {
      isScrollingRef.current = true;
      paneRefA.current.scrollTop = paneRefB.current.scrollTop;
      paneRefA.current.scrollLeft = paneRefB.current.scrollLeft;
      setTimeout(() => {
        isScrollingRef.current = false;
      }, 50);
    }
  };

  // Compute stats differences
  const getStructuralDifferences = () => {
    if (!docA || !docB) return [];
    
    const diffList: { type: 'error' | 'warning' | 'info' | 'success'; text: string; category: string }[] = [];
    
    // Page counts
    if (docA.pagesCount !== docB.pagesCount) {
      diffList.push({
        type: 'error',
        category: 'Bố cục (Layout)',
        text: `Số trang không khớp: Tài liệu A có ${docA.pagesCount} trang, Tài liệu B có ${docB.pagesCount} trang.`
      });
    } else {
      diffList.push({
        type: 'success',
        category: 'Bố cục (Layout)',
        text: `Khớp trang: Cả hai tài liệu đều có cùng số trang (${docA.pagesCount}).`
      });
    }

    // Measure table changes
    let tableCountA = 0;
    let tableCountB = 0;
    docA.pages.forEach(p => { if (p.tableData) tableCountA++; });
    docB.pages.forEach(p => { if (p.tableData) tableCountB++; });

    if (tableCountA !== tableCountB) {
      diffList.push({
        type: 'warning',
        category: 'Bảng số liệu (Tables)',
        text: `Cấu trúc bảng không khớp: Tài liệu A chứa ${tableCountA} bảng biểu, Tài liệu B chứa ${tableCountB} bảng biểu.`
      });
    } else if (tableCountA > 0) {
      diffList.push({
        type: 'info',
        category: 'Bảng số liệu (Tables)',
        text: `Khớp số lượng bảng (${tableCountA} bảng) - Nhưng ghi nhận có các sửa đổi thô tại giá trị dòng.`
      });
    }

    // Chart count
    let chartsA = 0;
    let chartsB = 0;
    docA.pages.forEach(p => { if (p.hasChart) chartsA++; });
    docB.pages.forEach(p => { if (p.hasChart) chartsB++; });

    if (chartsA !== chartsB) {
      diffList.push({
        type: 'warning',
        category: 'Đồ thị (Charts)',
        text: `Biến động biểu đồ: Tài liệu A có ${chartsA} phân tích biểu đồ, Tài liệu B có ${chartsB}.`
      });
    }

    // Annotations comparison
    const annCountA = (docA.annotations?.comments?.length || 0) + (docA.annotations?.stamps?.length || 0) + (docA.annotations?.signatures?.length || 0);
    const annCountB = (docB.annotations?.comments?.length || 0) + (docB.annotations?.stamps?.length || 0) + (docB.annotations?.signatures?.length || 0);
    if (annCountA !== annCountB) {
      diffList.push({
        type: 'info',
        category: 'Chú thích (Annotations)',
        text: `Thay đổi chú thích: Tài liệu A có ${annCountA} ghi chú/chữ ký, Tài liệu B có ${annCountB} ghi chú.`
      });
    }

    return diffList;
  };

  const structuralDiffs = getStructuralDifferences();

  // Run auto comparison / change reporter
  useEffect(() => {
    if (!docA || !docB) return;
    
    // Set loading
    setIsAnalyzing(true);
    setAiReport(null);

    const timer = setTimeout(() => {
      // Dynamic rule-based text diff reporter
      const reports: string[] = [];

      if (docA.id === 'bao-cao-tai-chinh' && docB.id === 'ban-thao-dieu-chinh') {
        reports.push("⚡ Phát hiện doanh thu thuần tăng kế hoạch từ **1,280 tỷ VNĐ** (A) lên **1,295 tỷ VNĐ** (B) tại Trang 1.");
        reports.push("📈 Tỷ lệ tăng trưởng ghi nhận thay đổi từ **18.5%** tăng vọt lên **19.2%**.");
        reports.push("📊 Tại Trang 2 (Bảng số liệu): Dòng 'Vận chuyển khách' đã sửa đổi từ **520** chuyển thành **540** (mục Q1/2025) và **640** thành **650** (mục Q1/2026).");
        reports.push("💸 Tại Trang 3 (Bảng cơ cấu chi phí): Chi nhiên liệu Jet A1 điều chỉnh tăng thêm từ **320 tỷ** lên **325 tỷ VNĐ**.");
        reports.push("🚨 Trang 4: Khuyến nghị thứ 3 ('Nghiên cứu mở rộng tuyến bay quốc tế') đã bị **XÓA BỎ HOÀN TOÀN** để tinh giản chiến lược ngắn hạn.");
      } else if (docA.id === docB.id) {
        reports.push("✨ Hai tài liệu giống hệt nhau! Không có bất cứ sai lệch văn bản thô hay cấu trúc nào.");
      } else {
        // Generic difference generator
        reports.push(`📂 Đang so sánh hai văn bản hoàn toàn độc lập: "${docA.fileTitle}" và "${docB.fileTitle}".`);
        reports.push(`📝 Khác biệt chính về kích cỡ: Văn bản A (${docA.fileSize}) so với Văn bản B (${docB.fileSize}).`);
        reports.push(`📑 Số trang chênh lệch: ${docA.pagesCount} trang (A) so với ${docB.pagesCount} trang (B).`);
        
        let wordDiff = 0;
        docA.pages.forEach((p, idx) => {
          const companionPage = docB.pages[idx];
          if (companionPage) {
            const wordsA = p.content.split(/\s+/).length;
            const wordsB = companionPage.content.split(/\s+/).length;
            wordDiff += Math.abs(wordsA - wordsB);
          }
        });
        if (wordDiff > 0) {
          reports.push(`🔤 Dự tính lệch khoảng **${wordDiff} từ ngữ** trên các trang tương đồng.`);
        }
      }
      
      setAiReport(reports);
      setIsAnalyzing(false);
    }, 700);

    return () => clearTimeout(timer);
  }, [docAId, docBId]);

  // Page index boundary logic
  const maxPage = docA && docB ? Math.max(docA.pagesCount, docB.pagesCount) : (docA?.pagesCount || 1);
  const safePageIndex = Math.min(currentPage - 1, (docA?.pagesCount || 1) - 1);
  const safePageBIndex = Math.min(currentPage - 1, (docB?.pagesCount || 1) - 1);

  const pageA: PDFPage | null = docA && docA.pages[safePageIndex] ? docA.pages[safePageIndex] : null;
  const pageB: PDFPage | null = docB && docB.pages[safePageBIndex] ? docB.pages[safePageBIndex] : null;

  // Run line-level alignments for current view
  let alignedLinesA: DiffLine[] = [];
  let alignedLinesB: DiffLine[] = [];

  if (pageA || pageB) {
    const linesA = pageA ? pageA.content.split('\n') : [];
    const linesB = pageB ? pageB.content.split('\n') : [];
    const alignment = alignLinesForDiff(linesA, linesB);
    alignedLinesA = alignment.diffA;
    alignedLinesB = alignment.diffB;
  }

  return (
    <div className="h-screen w-full flex flex-col bg-slate-100 font-sans text-slate-800">
      {/* 1. COMPANION TOOLBAR HEADER BAR */}
      <header className="h-16 bg-slate-900 border-b border-slate-950 flex items-center px-6 justify-between shrink-0 select-none text-white">
        <div className="flex items-center space-x-3">
          <button 
            onClick={onClose}
            className="p-1.5 hover:bg-slate-800 rounded bg-slate-800/50 cursor-pointer text-slate-300 hover:text-white transition-colors"
            title="Quay lại danh sách tệp"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <div className="flex items-center space-x-2">
            <div className="w-8 h-8 rounded bg-red-600 flex items-center justify-center shadow">
              <GitCompare className="w-4.5 h-4.5 font-bold" />
            </div>
            <div>
              <h1 className="text-sm font-bold tracking-tight text-white flex items-center gap-1.5 leading-none">
                So sánh Tài liệu Bản thảo song song (PDF Side-by-Side Diff)
              </h1>
              <p className="text-[10px] text-yellow-500 font-bold uppercase tracking-wider mt-0.5">Việt PDF Office Suite</p>
            </div>
          </div>
        </div>

        {/* Dynamic Selectors */}
        <div className="flex items-center space-x-6">
          {/* Document Selectors Row */}
          <div className="flex items-center space-x-2 text-xs">
            <div className="flex items-center gap-2 bg-slate-800 px-3 py-1.5 rounded-lg border border-slate-700">
              <span className="font-bold text-red-400">Gốc (A):</span>
              <select 
                value={docAId} 
                onChange={(e) => {
                  setDocAId(e.target.value);
                  setCurrentPage(1);
                }}
                className="bg-transparent border-none text-white font-semibold focus:outline-none focus:ring-0 max-w-[180px] cursor-pointer"
              >
                {docs.map(d => (
                  <option key={d.id} value={d.id} className="bg-slate-800 text-white">
                    {d.fileTitle}
                  </option>
                ))}
              </select>
            </div>

            <ArrowLeftRight className="w-4 h-4 text-slate-400" />

            <div className="flex items-center gap-2 bg-slate-800 px-3 py-1.5 rounded-lg border border-slate-700">
              <span className="font-bold text-emerald-400">Sửa đổi (B):</span>
              <select 
                value={docBId} 
                onChange={(e) => {
                  setDocBId(e.target.value);
                  setCurrentPage(1);
                }}
                className="bg-transparent border-none text-white font-semibold focus:outline-none focus:ring-0 max-w-[180px] cursor-pointer"
              >
                {docs.map(d => (
                  <option key={d.id} value={d.id} className="bg-slate-800 text-white">
                    {d.fileTitle}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Sync Scrolling toggle */}
          <button
            onClick={() => setSyncScroll(!syncScroll)}
            className={`px-3 py-1.5 rounded-lg border text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer ${
              syncScroll 
                ? 'bg-blue-650 border-blue-500 text-white shadow-sm shadow-blue-600/10' 
                : 'bg-slate-800 border-slate-700 text-slate-400 hover:text-white'
            }`}
            title="Cuộn cùng lúc cả hai bên để dễ đối soát số liệu liên hoàn"
          >
            {syncScroll ? <Link className="w-3.5 h-3.5" /> : <Link2Off className="w-3.5 h-3.5" />}
            Cuộn đồng bộ: {syncScroll ? 'BẬT' : 'TẮT'}
          </button>
        </div>
      </header>

      {/* 2. MAIN DIVIDER PANELS COMPRISING SIDEBAR AND COMPARER VIEWPORT */}
      <div className="flex-1 flex overflow-hidden">
        
        {/* SIDE BAR: SUMMARY AND STRUCTURAL DIFFS */}
        <aside className="w-80 bg-white border-r border-slate-200 flex flex-col justify-between shrink-0 overflow-y-auto">
          <div className="p-5 space-y-6">
            <div>
              <div className="flex items-center justify-between">
                <h2 className="text-xs font-black tracking-wider text-slate-400 uppercase">Đối soát Cấu trúc</h2>
                <span className="text-[9.5px] font-bold bg-slate-100 text-slate-600 border border-slate-200 px-1.5 py-0.5 rounded">
                  Structural
                </span>
              </div>
              <p className="text-[11px] text-slate-500 mt-1 mb-3">Phát hiện tự động sai lệch định dạng, số trang và sơ đồ.</p>
              
              <div className="space-y-2.5">
                {structuralDiffs.map((diff, index) => {
                  let badgeColor = "bg-blue-50 text-blue-700 border-blue-200";
                  let Icon = GitCompare;
                  if (diff.type === 'error') {
                    badgeColor = "bg-red-50 text-red-700 border-red-200";
                    Icon = AlertCircle;
                  } else if (diff.type === 'warning') {
                    badgeColor = "bg-orange-50 text-orange-700 border-orange-200";
                    Icon = AlertCircle;
                  } else if (diff.type === 'success') {
                    badgeColor = "bg-emerald-50 text-emerald-700 border-emerald-200";
                    Icon = CheckCircle2;
                  }
                  
                  return (
                    <div key={index} className={`p-3 rounded-lg border leading-snug flex items-start gap-2.5 ${badgeColor}`}>
                      <Icon className="w-4 h-4 shrink-0 mt-0.5" />
                      <div>
                        <p className="text-[10px] font-black uppercase tracking-tight opacity-75">{diff.category}</p>
                        <p className="text-xs font-medium mt-0.5">{diff.text}</p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* AI Summary Report */}
            <div className="pt-2">
              <div className="flex items-center justify-between mb-2">
                <h2 className="text-xs font-black tracking-wider text-slate-400 uppercase flex items-center gap-1">
                  <Sparkles className="w-3.5 h-3.5 text-yellow-500 fill-yellow-500" />
                  Báo cáo Phân tích AI
                </h2>
                {isAnalyzing && <RefreshCw className="w-3 h-3 text-slate-400 animate-spin" />}
              </div>

              {isAnalyzing ? (
                <div className="p-6 bg-slate-50 border border-slate-100 rounded-lg text-center space-y-2">
                  <div className="w-1.5 h-1.5 bg-red-600 rounded-full animate-ping mx-auto"></div>
                  <span className="text-xs font-semibold text-slate-500">Đang quét ký tự và số liệu...</span>
                </div>
              ) : aiReport ? (
                <div className="p-4 bg-red-50/50 border border-red-100 rounded-lg space-y-3 shadow-xs">
                  <div className="flex items-center gap-1.5 border-b border-red-100 pb-1.5">
                    <span className="text-[9.5px] px-1.5 py-0.5 bg-red-650 rounded text-white font-extrabold">ANALYSIS</span>
                    <span className="text-[10.5px] font-bold text-red-800 leading-none">Chênh Lệch Thực Tế</span>
                  </div>
                  <ul className="space-y-2.5 text-xs text-slate-700 font-medium">
                    {aiReport.map((line, idx) => {
                      // format markdown basic bold text
                      const formattedText = line.split('**').map((part, i) => 
                        i % 2 === 1 ? <strong key={i} className="text-red-950 font-extrabold bg-red-100/55 px-0.5 rounded">{part}</strong> : part
                      );
                      return (
                        <li key={idx} className="flex gap-1.5 items-start leading-relaxed border-b border-dashed border-red-100/50 pb-2 last:border-b-0 last:pb-0">
                          <span className="text-red-500 shrink-0 mt-0.5">•</span>
                          <span>{formattedText}</span>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              ) : (
                <div className="p-4 bg-slate-50 border border-slate-200 text-center rounded-lg text-xs text-slate-400">
                  Phát sinh lỗi hoặc không có dữ liệu đối chiếu.
                </div>
              )}
            </div>
            
            {/* Direct Open in tab button */}
            <div className="space-y-2">
              <button 
                onClick={() => docA && onOpenDoc(docA.id)}
                className="w-full py-2 bg-slate-100 hover:bg-slate-200 transition-colors text-slate-700 font-bold text-xs rounded-lg flex items-center justify-center gap-2 cursor-pointer border border-slate-200"
              >
                Mở tài liệu A chỉnh sửa rời
              </button>
              <button 
                onClick={() => docB && onOpenDoc(docB.id)}
                className="w-full py-2 bg-slate-100 hover:bg-slate-200 transition-colors text-slate-700 font-bold text-xs rounded-lg flex items-center justify-center gap-2 cursor-pointer border border-slate-200"
              >
                Mở tài liệu B chỉnh sửa rời
              </button>
            </div>
          </div>
          
          {/* Footer warning */}
          <div className="p-4 bg-slate-50 border-t border-slate-200 text-[10.5px] text-slate-500 leading-relaxed font-medium">
            <div className="flex gap-1.5 items-start">
              <Info className="w-3.5 h-3.5 text-slate-400 shrink-0 mt-0.5" />
              <span>
                <strong>Mẹo:</strong> Sử dụng tệp gốc và tệp bản thảo điều chỉnh preloaded để xem trải nghiệm so sánh chi tiết tuyệt hảo nhất!
              </span>
            </div>
          </div>
        </aside>

        {/* COMPREHENSIVE VIEWPORT CONTROLLER & TWIN PDF PANELS */}
        <section className="flex-1 flex flex-col overflow-hidden bg-slate-100 relative">
          
          {/* Internal sub-toolbar: Page Navigation */}
          <div className="h-11 bg-white border-b border-slate-200 flex items-center justify-between px-6 shrink-0 z-10 shadow-xs">
            {/* Pagination tools */}
            <div className="flex items-center space-x-3 text-xs font-bold text-slate-600">
              <button
                onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                disabled={currentPage === 1}
                className="p-1 px-1.5 rounded border border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-700 disabled:opacity-40 select-none cursor-pointer"
              >
                <ChevronLeft className="w-3.5 h-3.5" />
              </button>
              <span className="text-slate-800">
                TRANG <span className="bg-slate-105 border border-slate-200 px-1.5 py-0.5 rounded font-black text-red-650">{currentPage}</span> TRÊN {maxPage}
              </span>
              <button
                onClick={() => setCurrentPage(prev => Math.min(maxPage, prev + 1))}
                disabled={currentPage === maxPage}
                className="p-1 px-1.5 rounded border border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-700 disabled:opacity-40 select-none cursor-pointer"
              >
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* Quick explanatory legend indicators */}
            <div className="flex items-center space-x-5 text-[11px] font-bold">
              <div className="flex items-center gap-1.5">
                <span className="w-3 h-3 bg-red-150 border border-red-300 rounded"></span>
                <span className="text-red-750">Dòng bị Xoá / Thay Đổi</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="w-3 h-3 bg-emerald-150 border border-emerald-300 rounded"></span>
                <span className="text-emerald-750">Dòng được Thêm Mới</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="w-3 h-3 bg-yellow-100 border border-yellow-300 rounded"></span>
                <span className="text-yellow-750">Từ bôi đậm có sai lệch</span>
              </div>
            </div>
          </div>

          {/* 2-COLUMN CORRESPONDENCE PAGE DISPLAY */}
          <div className="flex-1 flex overflow-hidden p-6 gap-6">
            
            {/* PANEL LEFT: CONTENT OF DOCUMENT A */}
            <div className="flex-1 flex flex-col bg-white rounded-xl shadow-md border border-slate-200 overflow-hidden relative">
              {/* Header metadata label */}
              <div className="h-10 bg-slate-50 border-b border-slate-200 px-4 flex items-center justify-between shrink-0 font-bold text-xs text-slate-700">
                <span className="flex items-center gap-1.5 truncate">
                  <FileText className="w-4 h-4 text-red-600 shrink-0" />
                  Gốc: {docA ? docA.fileTitle : 'Trống'}
                </span>
                <span className="text-[10px] font-black text-red-600 bg-red-50 border border-red-150 px-2 py-0.5 rounded-full">
                  BẢN A
                </span>
              </div>

              {/* Scrollable Document Container */}
              <div 
                ref={paneRefA}
                onScroll={handleScrollA}
                className="flex-1 overflow-auto p-8 font-serif leading-relaxed text-sm antialiased"
              >
                {pageA ? (
                  <div className="space-y-6">
                    <h2 className="text-lg font-bold border-b border-slate-200 pb-2 text-slate-900 leading-tight">
                      {pageA.title}
                    </h2>
                    
                    {/* Aligned Content with Line highlights */}
                    <div className="whitespace-pre-wrap font-sans text-xs space-y-1 mt-4 select-text leading-relaxed">
                      {alignedLinesA.map((line, idx) => {
                        const companionLineVal = alignedLinesB[idx]?.value || '';
                        
                        let lineStyle = 'text-slate-800 hover:bg-slate-50/50';
                        let badgeSymbol = '';
                        let inlineContent: React.ReactNode = line.value;

                        if (line.type === 'removed' && line.value) {
                          lineStyle = 'bg-red-50 text-red-950 border-r-3 border-red-500 font-semibold px-1 rounded-sm py-0.5';
                          badgeSymbol = '− ';

                          // Detect if there is inline differences (word-level)
                          if (companionLineVal) {
                            const inlineDiff = highlightInlineDiff(line.value, companionLineVal);
                            if (inlineDiff) {
                              inlineContent = <>{inlineDiff.elementsA}</>;
                            }
                          }
                        } else if (line.type === 'removed' && !line.value) {
                          // Alignment Spacer / Spacer row
                          lineStyle = 'bg-slate-50 text-transparent select-none italic border-r border-dashed border-slate-200 opacity-25 py-0.5';
                          inlineContent = '[Trống - Dấu căn lề dòng bồi]';
                        }

                        return (
                          <div key={idx} className={`min-h-[22px] flex items-start gap-1 font-mono leading-relaxed transition-colors ${lineStyle}`}>
                            <span className="w-6 shrink-0 text-right pr-1 text-[9.5px] text-slate-400 select-none border-r border-slate-100 font-sans">
                              {line.value ? idx + 1 : ''}
                            </span>
                            <span className="flex-1 text-left select-text whitespace-pre-wrap pl-2 break-all">
                              {badgeSymbol}{inlineContent}
                            </span>
                          </div>
                        );
                      })}
                    </div>

                    {/* Rendering potential pages structure: Table */}
                    {pageA.tableData && (
                      <div className="mt-6 border border-slate-200 rounded-lg overflow-hidden font-sans text-[11px]">
                        <div className="bg-slate-50 px-3 py-1.5 border-b border-slate-200 flex items-center gap-1.5 font-bold text-slate-700">
                          <Table className="w-3.5 h-3.5 text-slate-500" />
                          Bảng biểu tài liệu A
                        </div>
                        <table className="w-full border-collapse">
                          <thead>
                            <tr className="bg-slate-100 text-slate-700 border-b border-slate-200">
                              {pageA.tableData.headers.map((h, i) => (
                                <th key={i} className="p-2 border-r border-slate-200 font-bold text-left last:border-r-0">
                                  {h}
                                </th>
                              ))}
                            </tr>
                          </thead>
                          <tbody>
                            {pageA.tableData.rows.map((row, rIdx) => {
                              // Cross reference table row edits in doc B
                              const bRow = pageB?.tableData?.rows?.[rIdx];
                              const isRowDiff = bRow && JSON.stringify(row) !== JSON.stringify(bRow);

                              return (
                                <tr key={rIdx} className={`border-b border-slate-150 hover:bg-slate-50/50 ${isRowDiff ? 'bg-red-50/40 text-red-950 font-semibold' : ''}`}>
                                  {row.map((cell, cIdx) => {
                                    const bCell = bRow?.[cIdx];
                                    const isCellDiff = bCell && cell !== bCell;
                                    
                                    return (
                                      <td key={cIdx} className={`p-2 border-r border-slate-200 last:border-r-0 ${isCellDiff ? 'bg-yellow-100/70 text-red-750 font-black' : ''}`}>
                                        {cell}
                                      </td>
                                    );
                                  })}
                                </tr>
                              );
                            })}
                          </tbody>
                        </table>
                      </div>
                    )}

                    {/* Chart preview A */}
                    {pageA.hasChart && (
                      <div className="mt-6 border border-slate-200 rounded-lg p-4 font-sans text-[11px] bg-sky-50/20">
                        <div className="flex items-center gap-1.5 font-bold text-sky-900 mb-3">
                          <BarChart2 className="w-4 h-4 text-sky-600 animate-pulse" />
                          Phân tích Đồ thị {pageA.chartType === 'revenue' ? 'Doanh Thu' : 'Chi Phí'} (Bản A)
                        </div>
                        <div className="h-28 bg-slate-50 border border-slate-200 rounded flex items-center justify-center text-slate-400">
                          {pageA.chartType === 'revenue' ? (
                            <div className="w-full flex items-end justify-around h-16 px-4">
                              <div className="w-8 bg-sky-400 h-10 rounded-t text-center text-[9px] text-white">520</div>
                              <div className="w-8 bg-sky-600 h-14 rounded-t text-center text-[9px] text-white">640</div>
                            </div>
                          ) : (
                            <div className="w-full flex items-end justify-around h-16 px-4">
                              <div className="w-8 bg-indigo-400 h-16 rounded-t text-center text-[9px] text-white">320</div>
                              <div className="w-8 bg-indigo-500 h-12 rounded-t text-center text-[9px] text-white">220</div>
                            </div>
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="h-full flex items-center justify-center text-slate-400 border border-slate-100 rounded-lg bg-slate-50 italic text-xs">
                    Văn bản A không tồn tại trang này
                  </div>
                )}
              </div>
            </div>

            {/* PANEL RIGHT: CONTENT OF DOCUMENT B */}
            <div className="flex-1 flex flex-col bg-white rounded-xl shadow-md border border-slate-200 overflow-hidden relative">
              {/* Header metadata label */}
              <div className="h-10 bg-slate-50 border-b border-slate-200 px-4 flex items-center justify-between shrink-0 font-bold text-xs text-slate-700">
                <span className="flex items-center gap-1.5 truncate">
                  <FileText className="w-4 h-4 text-emerald-600 shrink-0" />
                  Sửa đổi: {docB ? docB.fileTitle : 'Trống'}
                </span>
                <span className="text-[10px] font-black text-emerald-600 bg-emerald-50 border border-emerald-150 px-2 py-0.5 rounded-full">
                  BẢN B
                </span>
              </div>

              {/* Scrollable Document Container */}
              <div 
                ref={paneRefB}
                onScroll={handleScrollB}
                className="flex-1 overflow-auto p-8 font-serif leading-relaxed text-sm antialiased"
              >
                {pageB ? (
                  <div className="space-y-6">
                    <h2 className="text-lg font-bold border-b border-slate-200 pb-2 text-slate-900 leading-tight">
                      {pageB.title}
                    </h2>
                    
                    {/* Aligned Content with Line highlights */}
                    <div className="whitespace-pre-wrap font-sans text-xs space-y-1 mt-4 select-text leading-relaxed">
                      {alignedLinesB.map((line, idx) => {
                        const companionLineVal = alignedLinesA[idx]?.value || '';

                        let lineStyle = 'text-slate-800 hover:bg-slate-50/50';
                        let badgeSymbol = '';
                        let inlineContent: React.ReactNode = line.value;

                        if (line.type === 'added' && line.value) {
                          lineStyle = 'bg-emerald-50 text-emerald-950 border-l-3 border-emerald-500 font-semibold px-1 rounded-sm py-0.5';
                          badgeSymbol = '+ ';

                          // Detect if there is inline differences (word-level)
                          if (companionLineVal) {
                            const inlineDiff = highlightInlineDiff(companionLineVal, line.value);
                            if (inlineDiff) {
                              inlineContent = <>{inlineDiff.elementsB}</>;
                            }
                          }
                        } else if (line.type === 'added' && !line.value) {
                          // Alignment Spacer / Spacer row
                          lineStyle = 'bg-slate-50 text-transparent select-none italic border-l border-dashed border-slate-200 opacity-25 py-0.5';
                          inlineContent = '[Trống - Dấu căn lề dòng bồi]';
                        }

                        return (
                          <div key={idx} className={`min-h-[22px] flex items-start gap-1 font-mono leading-relaxed transition-colors ${lineStyle}`}>
                            <span className="w-6 shrink-0 text-right pr-1 text-[9.5px] text-slate-400 select-none border-r border-slate-100 font-sans">
                              {line.value ? idx + 1 : ''}
                            </span>
                            <span className="flex-1 text-left select-text whitespace-pre-wrap pl-2 break-all">
                              {badgeSymbol}{inlineContent}
                            </span>
                          </div>
                        );
                      })}
                    </div>

                    {/* Rendering potential pages structure: Table */}
                    {pageB.tableData && (
                      <div className="mt-6 border border-slate-200 rounded-lg overflow-hidden font-sans text-[11px]">
                        <div className="bg-slate-50 px-3 py-1.5 border-b border-slate-200 flex items-center gap-1.5 font-bold text-slate-700">
                          <Table className="w-3.5 h-3.5 text-slate-500" />
                          Bảng biểu tài liệu B
                        </div>
                        <table className="w-full border-collapse">
                          <thead>
                            <tr className="bg-slate-100 text-slate-700 border-b border-slate-200">
                              {pageB.tableData.headers.map((h, i) => (
                                <th key={i} className="p-2 border-r border-slate-200 font-bold text-left last:border-r-0">
                                  {h}
                                </th>
                              ))}
                            </tr>
                          </thead>
                          <tbody>
                            {pageB.tableData.rows.map((row, rIdx) => {
                              // Cross reference table row edits in doc B
                              const aRow = pageA?.tableData?.rows?.[rIdx];
                              const isRowDiff = aRow && JSON.stringify(row) !== JSON.stringify(aRow);

                              return (
                                <tr key={rIdx} className={`border-b border-slate-150 hover:bg-slate-50/50 ${isRowDiff ? 'bg-emerald-50/40 text-emerald-950 font-semibold' : ''}`}>
                                  {row.map((cell, cIdx) => {
                                    const aCell = aRow?.[cIdx];
                                    const isCellDiff = aCell && cell !== aCell;
                                    
                                    return (
                                      <td key={cIdx} className={`p-2 border-r border-slate-200 last:border-r-0 ${isCellDiff ? 'bg-yellow-105 text-emerald-750 font-black' : ''}`}>
                                        {cell}
                                      </td>
                                    );
                                  })}
                                </tr>
                              );
                            })}
                          </tbody>
                        </table>
                      </div>
                    )}

                    {/* Chart preview B */}
                    {pageB.hasChart && (
                      <div className="mt-6 border border-slate-200 rounded-lg p-4 font-sans text-[11px] bg-emerald-50/20">
                        <div className="flex items-center gap-1.5 font-bold text-emerald-900 mb-3">
                          <BarChart2 className="w-4 h-4 text-emerald-600" />
                          Phân tích Đồ thị {pageB.chartType === 'revenue' ? 'Doanh Thu' : 'Chi Phí'} (Bản B - Có sửa số)
                        </div>
                        <div className="h-28 bg-slate-50 border border-slate-200 rounded flex items-center justify-center text-slate-400">
                          {pageB.chartType === 'revenue' ? (
                            <div className="w-full flex items-end justify-around h-16 px-4">
                              <div className="w-8 bg-emerald-400 h-10 rounded-t text-center text-[9px] text-white">520</div>
                              {/* Growth bar is higher! */}
                              <div className="w-8 bg-emerald-600 h-[70px] rounded-t text-center text-[9px] text-white font-extrabold flex items-center justify-center">650</div>
                            </div>
                          ) : (
                            <div className="w-full flex items-end justify-around h-16 px-4">
                              <div className="w-8 bg-emerald-400/80 h-[166px] rounded-t text-center text-[9px] text-white font-extrabold">325</div>
                              <div className="w-8 bg-emerald-500 h-12 rounded-t text-center text-[9px] text-white">220</div>
                            </div>
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="h-full flex items-center justify-center text-slate-400 border border-slate-100 rounded-lg bg-slate-50 italic text-xs">
                    Văn bản B không tồn tại trang này
                  </div>
                )}
              </div>
            </div>

          </div>
        </section>

      </div>
    </div>
  );
}
