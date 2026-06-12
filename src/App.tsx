import React, { useState } from 'react';
import { initialDocs } from './docsData';
import { PDFDoc, Comment, Highlight, Drawing, Stamp, Signature } from './types';
import HomeView from './components/HomeView';
import RibbonToolbar, { RibbonTab, ToolType } from './components/RibbonToolbar';
import NavigationSidebar from './components/NavigationSidebar';
import PDFCanvas from './components/PDFCanvas';
import AIChatSidebar from './components/AIChatSidebar';
import { 
  X, Plus, Home, Sparkles, CheckCircle2, ChevronRight, Download, 
  RefreshCw, FileText
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export default function App() {
  // Master document state
  const [docs, setDocs] = useState<PDFDoc[]>(initialDocs);

  // View state: 'home' for start launcher, 'viewer' for tabular workspace
  const [currentView, setCurrentView] = useState<'home' | 'viewer'>('home');

  // Multi-tab layout states
  const [openTabIds, setOpenTabIds] = useState<string[]>([]);
  const [activeTabId, setActiveTabId] = useState<string>('');

  // PDF Viewer Viewport and active Ribbon controls
  const [activeRibbonTab, setActiveRibbonTab] = useState<RibbonTab>('home');
  const [activeTool, setActiveTool] = useState<ToolType>('hand');
  const [stampType, setStampType] = useState<'APPROVED' | 'DRAFT' | 'CONFIDENTIAL' | 'URGENT'>('APPROVED');
  const [zoomLevel, setZoomLevel] = useState<number>(100);
  const [rotationAngle, setRotationAngle] = useState<number>(0);

  // Left Navigation Panel states
  const [leftSidebarOpen, setLeftSidebarOpen] = useState<boolean>(true);
  const [activeLeftTab, setActiveLeftTab] = useState<'thumbnails' | 'outline' | 'comments' | 'attachments'>('thumbnails');

  // AI chat tray open
  const [aiSidebarOpen, setAiSidebarOpen] = useState<boolean>(false);

  // Active reading cursor state
  const [currentPageIndex, setCurrentPageIndex] = useState<number>(0);

  // Conversion/Export visual progress state
  const [exportProgress, setExportProgress] = useState<{
    isExporting: boolean;
    format: string;
    progress: number;
    completed: boolean;
    resultText?: string;
  } | null>(null);

  // Find active doc object
  const activeDoc = docs.find(d => d.id === activeTabId) || null;

  // Handler: When clicking on quick stars or card stars
  const handleStarDoc = (docId: string) => {
    setDocs(prevDocs => 
      prevDocs.map(d => 
        d.id === docId ? { ...d, isStarred: !d.isStarred } : d
      )
    );
  };

  // Handler: Select a document from home
  const handleOpenDoc = (docId: string) => {
    // If it's already in tabs, just switch to it
    if (!openTabIds.includes(docId)) {
      setOpenTabIds(prev => [...prev, docId]);
    }
    setActiveTabId(docId);
    setCurrentPageIndex(0);
    setRotationAngle(0);
    setCurrentView('viewer');
    // Open AI sidebar default if the user requested it earlier
    setAiSidebarOpen(false);
  };

  // Handler: Close active tab
  const handleCloseTab = (docId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const remainingTabs = openTabIds.filter(id => id !== docId);
    setOpenTabIds(remainingTabs);

    if (activeTabId === docId) {
      if (remainingTabs.length > 0) {
        // focus the last tab
        setActiveTabId(remainingTabs[remainingTabs.length - 1]);
        setCurrentPageIndex(0);
      } else {
        // Go back home if no tabs remain
        setCurrentView('home');
        setActiveTabId('');
      }
    }
  };

  // Handler: Create custom plain text doc
  const handleCreateNewDoc = (title: string, rawContent: string) => {
    const cleanId = `custom-${Date.now()}`;
    const newDoc: PDFDoc = {
      id: cleanId,
      fileTitle: title,
      fileSize: "40 KB",
      dateModified: new Date().toLocaleDateString('vi-VN') + " " + new Date().toLocaleTimeString('vi-VN'),
      isStarred: false,
      pagesCount: 1,
      category: 'recent',
      pages: [
        {
          pageNumber: 1,
          title: "Trang 1: Soạn thảo văn bản",
          content: rawContent
        }
      ],
      annotations: {
        comments: [],
        highlights: [],
        drawings: [],
        stamps: [],
        signatures: []
      }
    };

    setDocs(prev => [newDoc, ...prev]);
    handleOpenDoc(cleanId);
  };

  // ==================== WORKSPACE OPERATIONS (MERGE & COMPRESS) ====================
  const handleMergeDocs = (selectedDocIds: string[], newTitle: string) => {
    const docsToMerge = selectedDocIds.map(id => docs.find(d => d.id === id)).filter(Boolean) as PDFDoc[];
    if (docsToMerge.length === 0) return;

    // Combine pages
    const combinedPages = docsToMerge.flatMap((doc, docIdx) => {
      return doc.pages.map((p, pageIdx) => ({
        ...p,
      }));
    });

    // Re-index combined pages
    combinedPages.forEach((p, idx) => {
      p.pageNumber = idx + 1;
      p.title = `Trang ${idx + 1}: ${p.title.substring(p.title.indexOf(':') + 1 || 0).trim()}`;
    });

    // Offset page indices in annotations!
    const combinedComments = docsToMerge.flatMap((doc, docIdx) => {
      let offset = 0;
      for (let i = 0; i < docIdx; i++) {
        offset += docsToMerge[i].pagesCount;
      }
      return doc.annotations.comments.map(c => ({
        ...c,
        id: `merged-${c.id}-${Date.now()}`,
        pageIndex: c.pageIndex + offset
      }));
    });

    const combinedHighlights = docsToMerge.flatMap((doc, docIdx) => {
      let offset = 0;
      for (let i = 0; i < docIdx; i++) {
        offset += docsToMerge[i].pagesCount;
      }
      return doc.annotations.highlights.map(h => ({
        ...h,
        id: `merged-${h.id}-${Date.now()}`,
        pageIndex: h.pageIndex + offset
      }));
    });

    const combinedDrawings = docsToMerge.flatMap((doc, docIdx) => {
      let offset = 0;
      for (let i = 0; i < docIdx; i++) {
        offset += docsToMerge[i].pagesCount;
      }
      return doc.annotations.drawings.map(d => ({
        ...d,
        id: `merged-${d.id}-${Date.now()}`,
        pageIndex: d.pageIndex + offset
      }));
    });

    const combinedStamps = docsToMerge.flatMap((doc, docIdx) => {
      let offset = 0;
      for (let i = 0; i < docIdx; i++) {
        offset += docsToMerge[i].pagesCount;
      }
      return doc.annotations.stamps.map(s => ({
        ...s,
        id: `merged-${s.id}-${Date.now()}`,
        pageIndex: s.pageIndex + offset
      }));
    });

    const combinedSignatures = docsToMerge.flatMap((doc, docIdx) => {
      let offset = 0;
      for (let i = 0; i < docIdx; i++) {
        offset += docsToMerge[i].pagesCount;
      }
      return doc.annotations.signatures.map(s => ({
        ...s,
        id: `merged-${s.id}-${Date.now()}`,
        pageIndex: s.pageIndex + offset
      }));
    });

    const totalPages = combinedPages.length;
    const totalSizeMb = docsToMerge.reduce((acc, doc) => {
      const numeric = parseFloat(doc.fileSize) || 0.2;
      return acc + numeric;
    }, 0);
    const formattedSize = totalSizeMb >= 1 ? `${totalSizeMb.toFixed(1)} MB` : `${Math.round(totalSizeMb * 1024)} KB`;

    const newId = `merged-${Date.now()}`;
    const newDoc: PDFDoc = {
      id: newId,
      fileTitle: newTitle.endsWith('.pdf') ? newTitle : `${newTitle}.pdf`,
      fileSize: formattedSize,
      dateModified: new Date().toLocaleDateString('vi-VN') + " " + new Date().toLocaleTimeString('vi-VN'),
      isStarred: false,
      pagesCount: totalPages,
      category: 'recent',
      pages: combinedPages,
      annotations: {
        comments: combinedComments,
        highlights: combinedHighlights,
        drawings: combinedDrawings,
        stamps: combinedStamps,
        signatures: combinedSignatures
      }
    };

    setDocs(prev => [newDoc, ...prev]);
    handleOpenDoc(newId);
  };

  const handleCompressDoc = (docId: string, ratio: number) => {
    const targetDoc = docs.find(d => d.id === docId);
    if (!targetDoc) return;

    const currentSizeStr = targetDoc.fileSize;
    let parsedSize = parseFloat(currentSizeStr) || 1.0;
    let isMb = currentSizeStr.toLowerCase().includes('mb');
    
    let reductionFactor = 1 - ratio; 
    let newSize = parsedSize * reductionFactor;
    if (newSize < 0.05) newSize = 0.05;

    const formattedNewSize = isMb && newSize >= 1 
      ? `${newSize.toFixed(2)} MB` 
      : isMb 
        ? `${Math.round(newSize * 1024)} KB` 
        : `${Math.round(newSize)} KB`;

    setDocs(prevDocs => 
      prevDocs.map(d => {
        if (d.id !== docId) return d;
        return {
          ...d,
          fileSize: formattedNewSize,
          dateModified: new Date().toLocaleDateString('vi-VN') + " " + new Date().toLocaleTimeString('vi-VN'),
        };
      })
    );
  };

  // Handler: Rotate current page
  const handleRotatePages = () => {
    setRotationAngle(prev => (prev + 90) % 360);
  };

  // Handler: Click to convert PDF format
  const handleConvertDoc = (format: string) => {
    if (!activeDoc) return;
    
    // Launch exporting progress
    setExportProgress({
      isExporting: true,
      format,
      progress: 0,
      completed: false
    });

    let mockInterval = setInterval(() => {
      setExportProgress(prev => {
        if (!prev) return null;
        if (prev.progress >= 100) {
          clearInterval(mockInterval);
          return {
            ...prev,
            progress: 100,
            completed: true,
            resultText: `Quy trình chuyển đổi thành công tài liệu "${activeDoc.fileTitle}" sang tệp văn phòng định dạng ${format} đạt hiệu chuẩn ISO-32000.\nBạn có thể tải tệp về sử dụng trực tiếp trên máy Windows.`
          };
        }
        return {
          ...prev,
          progress: prev.progress + 20
        };
      });
    }, 300);
  };

  // ==================== ANNOTATIONS PERSISTENCE HANDLERS ====================
  const handleAddComment = (pageIndex: number, text: string, x: number, y: number) => {
    if (!activeTabId) return;

    const newComment: Comment = {
      id: `comment-${Date.now()}`,
      author: "Nguyễn Quốc Quyết (Người dùng)",
      text,
      date: new Date().toLocaleDateString('vi-VN') + " " + new Date().toLocaleTimeString('vi-VN'),
      pageIndex,
      x,
      y
    };

    setDocs(prevDocs => 
      prevDocs.map(d => {
        if (d.id !== activeTabId) return d;
        return {
          ...d,
          annotations: {
            ...d.annotations,
            comments: [...d.annotations.comments, newComment]
          }
        };
      })
    );
  };

  const handleAddHighlight = (pageIndex: number, text: string, start: number, end: number) => {
    if (!activeTabId) return;

    const newHighlight: Highlight = {
      id: `highlight-${Date.now()}`,
      pageIndex,
      text,
      startIndex: start,
      endIndex: end,
      color: "bg-yellow-200"
    };

    setDocs(prevDocs => 
      prevDocs.map(d => {
        if (d.id !== activeTabId) return d;
        return {
          ...d,
          annotations: {
            ...d.annotations,
            highlights: [...d.annotations.highlights, newHighlight]
          }
        };
      })
    );
  };

  const handleAddDrawing = (pageIndex: number, drawing: Drawing) => {
    if (!activeTabId) return;

    setDocs(prevDocs => 
      prevDocs.map(d => {
        if (d.id !== activeTabId) return d;
        return {
          ...d,
          annotations: {
            ...d.annotations,
            drawings: [...d.annotations.drawings, drawing]
          }
        };
      })
    );
  };

  const handleAddStamp = (pageIndex: number, stamp: Stamp) => {
    if (!activeTabId) return;

    setDocs(prevDocs => 
      prevDocs.map(d => {
        if (d.id !== activeTabId) return d;
        return {
          ...d,
          annotations: {
            ...d.annotations,
            stamps: [...d.annotations.stamps, stamp]
          }
        };
      })
    );
  };

  const handleAddSignature = (pageIndex: number, signature: Signature) => {
    if (!activeTabId) return;

    setDocs(prevDocs => 
      prevDocs.map(d => {
        if (d.id !== activeTabId) return d;
        return {
          ...d,
          annotations: {
            ...d.annotations,
            signatures: [...d.annotations.signatures, signature]
          }
        };
      })
    );
  };

  const handleDeleteAnnotation = (
    type: 'comment' | 'highlight' | 'drawing' | 'stamp' | 'signature',
    id: string
  ) => {
    if (!activeTabId) return;

    setDocs(prevDocs => 
      prevDocs.map(d => {
        if (d.id !== activeTabId) return d;
        
        const ann = { ...d.annotations };
        if (type === 'comment') {
          ann.comments = ann.comments.filter(c => c.id !== id);
        } else if (type === 'highlight') {
          ann.highlights = ann.highlights.filter(h => h.id !== id);
        } else if (type === 'drawing') {
          ann.drawings = ann.drawings.filter(dr => dr.id !== id);
        } else if (type === 'stamp') {
          ann.stamps = ann.stamps.filter(s => s.id !== id);
        } else if (type === 'signature') {
          ann.signatures = ann.signatures.filter(s => s.id !== id);
        }

        return {
          ...d,
          annotations: ann
        };
      })
    );
  };

  return (
    <div className="h-screen w-screen overflow-hidden flex flex-col bg-slate-100 select-none font-sans">
      
      {/* 1. VIEW ROUTER SPLIT */}
      <AnimatePresence mode="wait">
        {currentView === 'home' ? (
          /* WINDOWS HOME VIEW LAUNCHER */
          <motion.div
            key="home-screen"
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 20 }}
            className="flex-1 h-full"
          >
            <HomeView
              docs={docs}
              onOpenDoc={handleOpenDoc}
              onStarDoc={handleStarDoc}
              onCreateNewDoc={handleCreateNewDoc}
              onMergeDocs={handleMergeDocs}
              onCompressDoc={handleCompressDoc}
            />
          </motion.div>
        ) : (
          /* MULTI-TAB PDF VIEWER VIEWPORT */
          <motion.div
            key="pdf-viewer"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="flex-1 flex flex-col h-full overflow-hidden"
          >
            {/* TAB HEADERS MANAGER BAR */}
            <div className="h-10 bg-slate-900 border-b border-slate-950 flex items-center px-4 justify-between select-none">
              <div className="flex items-center space-x-1.5 h-full pt-1.5 overflow-x-auto scrollbar-none max-w-5xl">
                {/* Back to Home Quick Icon tab */}
                <button
                  id="tab-btn-back-home"
                  onClick={() => setCurrentView('home')}
                  className="px-2.5 py-1 text-slate-400 hover:text-white transition-colors duration-150 flex items-center gap-1.5 text-xs mr-1 rounded bg-slate-800 cursor-pointer"
                  title="Danh sách tệp của tôi"
                >
                  <Home className="w-3.5 h-3.5" />
                </button>

                {/* Opened document tabs */}
                {openTabIds.map(tabId => {
                  const tabDoc = docs.find(d => d.id === tabId);
                  if (!tabDoc) return null;
                  const isActive = activeTabId === tabId;

                  return (
                    <div
                      key={tabId}
                      id={`workspace-tab-${tabId}`}
                      onClick={() => {
                        setActiveTabId(tabId);
                        setCurrentPageIndex(0);
                      }}
                      className={`h-full px-4 rounded-t-lg text-xs font-bold flex items-center gap-2.5 transition-all duration-150 shrink-0 cursor-pointer relative top-[1px] border-t border-x ${
                        isActive
                          ? 'bg-white text-slate-800 border-slate-200 border-t-red-600 border-t-2 z-10 scale-[1.02]'
                          : 'bg-slate-850 text-slate-400 border-transparent hover:text-slate-200'
                      }`}
                    >
                      <FileText className={`w-3.5 h-3.5 ${isActive ? 'text-red-600' : 'text-slate-500'}`} />
                      <span className="max-w-[130px] truncate">{tabDoc.fileTitle}</span>
                      <button
                        id={`tab-close-btn-${tabId}`}
                        onClick={(e) => handleCloseTab(tabId, e)}
                        className={`p-0.5 rounded-full hover:bg-slate-200 hover:text-slate-950 transition-colors ${
                          isActive ? 'text-slate-500' : 'text-slate-500 hover:text-slate-300'
                        }`}
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </div>
                  );
                })}

                {/* Create tab helper add button */}
                <button
                  onClick={() => setCurrentView('home')}
                  className="p-1 text-slate-400 hover:text-white hover:bg-slate-800 rounded transition-colors cursor-pointer"
                  title="Mở thêm tệp PDF từ Trang Chủ"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>

              <div className="flex items-center space-x-2 text-[11px] text-yellow-400 font-bold bg-slate-950 border border-slate-800 px-3 py-1 rounded">
                <Sparkles className="w-3.5 h-3.5 text-yellow-400 fill-yellow-400" />
                <span>Trợ lý AI sẵn sàng</span>
              </div>
            </div>

            {/* RIBBON TOOLBAR ROW */}
            <RibbonToolbar
              activeTab={activeRibbonTab}
              onTabChange={setActiveRibbonTab}
              activeTool={activeTool}
              onToolChange={(tool) => {
                setActiveTool(tool);
                // Clear any running draw states if switching off draw
              }}
              stampType={stampType}
              onStampTypeChange={setStampType}
              zoomLevel={zoomLevel}
              onZoomChange={setZoomLevel}
              onRotatePages={handleRotatePages}
              onToggleAISidebar={() => setAiSidebarOpen(!aiSidebarOpen)}
              onHomeClick={() => setCurrentView('home')}
              onConvertClick={handleConvertDoc}
            />

            {/* LOWER CONTENT DOCKS */}
            <div className="flex-1 flex overflow-hidden bg-slate-200/50 relative">
              
              {/* Left Navigation Panel View */}
              <NavigationSidebar
                doc={activeDoc || docs[0]}
                activeSidebarTab={activeLeftTab}
                onSidebarTabChange={setActiveLeftTab}
                isOpen={leftSidebarOpen}
                onToggleOpen={() => setLeftSidebarOpen(!leftSidebarOpen)}
                currentPageIndex={currentPageIndex}
                onPageSelect={(pageIdx) => {
                  setCurrentPageIndex(pageIdx);
                }}
              />

              {/* Renders Active Document Sheet inside Canvas */}
              {activeDoc ? (
                <PDFCanvas
                  doc={activeDoc}
                  currentPageIndex={currentPageIndex}
                  onPageChange={setCurrentPageIndex}
                  zoomLevel={zoomLevel}
                  rotationAngle={rotationAngle}
                  activeTool={activeTool}
                  stampType={stampType}
                  onAddComment={handleAddComment}
                  onAddHighlight={handleAddHighlight}
                  onAddDrawing={handleAddDrawing}
                  onAddStamp={handleAddStamp}
                  onAddSignature={handleAddSignature}
                  onDeleteAnnotation={handleDeleteAnnotation}
                />
              ) : (
                <div className="flex-1 flex items-center justify-center p-8 bg-slate-700/5 text-slate-400 italic">
                  Không tìm thấy tài liệu PDF nào hoạt động.
                </div>
              )}

              {/* Renders AI Gemini Chat Sidebar */}
              {activeDoc && (
                <AIChatSidebar
                  doc={activeDoc}
                  isOpen={aiSidebarOpen}
                  onClose={() => setAiSidebarOpen(false)}
                />
              )}
            </div>

            {/* STATUS FOOTER BAR */}
            {activeDoc && (
              <footer className="h-7 bg-white border-t border-slate-200 px-6 flex items-center justify-between text-[11px] text-slate-500 font-sans tracking-wide shrink-0">
                <div className="flex items-center space-x-4 font-bold">
                  <span>Trang {currentPageIndex + 1} / {activeDoc.pagesCount}</span>
                  <span>|</span>
                  <div className="flex items-center space-x-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
                    <span className="text-emerald-600 uppercase text-[9px] tracking-wider font-black">Local</span>
                  </div>
                </div>

                <div className="flex items-center space-x-4">
                  <span className="italic">Kích hoạt phím chuột để phóng thu</span>
                  <span>Bảo mật AES-256</span>
                </div>
              </footer>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {/* 2. EXPORT PROGRESS WINDOWS MODAL OVERLAY */}
      <AnimatePresence>
        {exportProgress && (
          <div className="fixed inset-0 bg-black/40 backdrop-blur-3xs flex items-center justify-center z-50">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-white p-6 rounded-xl border border-slate-200 max-w-sm w-full text-center space-y-4 shadow-2xl font-sans"
            >
              <div className="w-12 h-12 rounded-full bg-red-50 text-red-600 flex items-center justify-center mx-auto">
                <RefreshCw className={`w-6 h-6 ${!exportProgress.completed ? 'animate-spin' : ''}`} />
              </div>

              <div>
                <h3 className="text-sm font-bold text-slate-800">
                  {exportProgress.completed ? 'Chuyển Đổi Hoàn Tất!' : `Đang Chuyển Đổi Sang ${exportProgress.format}`}
                </h3>
                <p className="text-xs text-slate-500 mt-1">
                  {exportProgress.completed 
                    ? 'Tài liệu của bạn đã sẵn sàng dưới phiên bản nén độ phân giải cao.' 
                    : `Hệ thống Việt PDF đang bóc tách kết cấu tệp tin...`}
                </p>
              </div>

              {/* Progress bar */}
              <div className="space-y-1.5">
                <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                  <div 
                    className="bg-red-600 h-full transition-all duration-300 rounded-full" 
                    style={{ width: `${exportProgress.progress}%` }}
                  ></div>
                </div>
                <div className="flex justify-between text-[10px] text-slate-400 font-black">
                  <span>Mức độ: {exportProgress.progress}%</span>
                  <span>Chuẩn ISO-32000</span>
                </div>
              </div>

              {exportProgress.completed && (
                <div className="p-3 bg-slate-50 border border-slate-100 rounded-lg text-left text-[11px] leading-relaxed font-semibold text-slate-600 space-y-2">
                  <p>{exportProgress.resultText}</p>
                  <button
                    onClick={() => {
                      alert(`Đã khởi động tải xuống tệp: ${activeDoc?.fileTitle.replace('.pdf', '')}_converted.${exportProgress.format.toLowerCase()}`);
                    }}
                    className="w-full py-2 bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs rounded-lg transition-all flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5" />
                    Tải Tệp {exportProgress.format} Ngay
                  </button>
                </div>
              )}

              <div className="pt-2">
                <button
                  onClick={() => setExportProgress(null)}
                  className="px-4 py-1.5 bg-slate-100 hover:bg-slate-200 text-xs font-bold text-slate-700 rounded-lg transition-colors cursor-pointer"
                >
                  Đóng Hộp thoại
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
