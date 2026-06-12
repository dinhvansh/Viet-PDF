import React, { useState } from 'react';
import { initialDocs } from './docsData';
import { PDFDoc, Comment, Highlight, Drawing, Stamp, Signature } from './types';
import HomeView from './components/HomeView';
import RibbonToolbar, { RibbonTab, ToolType } from './components/RibbonToolbar';
import NavigationSidebar from './components/NavigationSidebar';
import PDFCanvas from './components/PDFCanvas';
import AIChatSidebar from './components/AIChatSidebar';
import SignatureConfigModal from './components/SignatureConfigModal';
import { 
  X, Plus, Home, Sparkles, CheckCircle2, ChevronRight, Download, 
  RefreshCw, FileText, Keyboard, HelpCircle,
  Cpu, Key, Terminal, Code, AlertTriangle, ShieldCheck, GitCompare
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import DocumentComparer from './components/DocumentComparer';

export default function App() {
  // Master document state
  const [docs, setDocs] = useState<PDFDoc[]>(initialDocs);

  // View state: 'home' for start launcher, 'viewer' for tabular workspace, 'compare' for side-by-side diff
  const [currentView, setCurrentView] = useState<'home' | 'viewer' | 'compare'>('home');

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

  // Watermark configuration states
  const [showWatermarkModal, setShowWatermarkModal] = useState<boolean>(false);
  const [watermarkText, setWatermarkText] = useState<string>('BẢN QUYỀN VIỆT PDF');
  const [watermarkColor, setWatermarkColor] = useState<string>('#cbd5e1'); // default slate-300
  const [watermarkOpacity, setWatermarkOpacity] = useState<number>(0.2);
  const [watermarkRotation, setWatermarkRotation] = useState<number>(-30);
  const [watermarkFontSize, setWatermarkFontSize] = useState<number>(45);

  // Keyboard Shortcuts Modal State
  const [showShortcutsModal, setShowShortcutsModal] = useState<boolean>(false);

  // Custom Electronic Signature states
  const [showSignatureConfigModal, setShowSignatureConfigModal] = useState<boolean>(false);
  const [sigConfigType, setSigConfigType] = useState<'draw' | 'type'>('type');
  const [sigConfigName, setSigConfigName] = useState<string>('Nguyễn Quốc Quyết');
  const [sigConfigInfo, setSigConfigInfo] = useState<string>('Chức vụ: CEO / Email: vanqn95@gmail.com');
  const [sigConfigColor, setSigConfigColor] = useState<string>('#1d4ed8'); // Classic Signature Blue
  const [sigConfigFontStyle, setSigConfigFontStyle] = useState<string>('font-signature-elegant');
  const [sigConfigDrawnPath, setSigConfigDrawnPath] = useState<string>(''); // Storage for drawn signature base64 dataUrl

  // USB Token CA Signing States
  const [showUsbModal, setShowUsbModal] = useState<boolean>(false);
  const [usbModalTab, setUsbModalTab] = useState<'sign' | 'agent-code'>('sign');
  const [usbAgentConnected, setUsbAgentConnected] = useState<'connected' | 'disconnected' | 'connecting'>('disconnected');
  const [usbTokenInserted, setUsbTokenInserted] = useState<boolean>(false);
  const [usbTokenIssuer, setUsbTokenIssuer] = useState<string>('VNPT-CA');
  const [usbPinCode, setUsbPinCode] = useState<string>('');
  const [usbPinValid, setUsbPinValid] = useState<boolean | null>(null);
  const [usbStep, setUsbStep] = useState<'agent' | 'select' | 'pin' | 'ready' | 'placed'>('agent');
  const [usbLogs, setUsbLogs] = useState<string[]>([]);
  const [selectedCertIndex, setSelectedCertIndex] = useState<number>(0);

  // Pre-configured virtual USB CA certificates
  const virtualCerts = [
    {
      subject: "CÔNG TY TNHH CÔNG NGHỆ & ĐẦU TƯ VIỆT PDF",
      taxCode: "MST: 0102030405",
      organization: "Viet PDF Tech Co., Ltd",
      issuer: "VNPT-CA G2 - BAN BẢN QUYỀN SỐ",
      serial: "VNPT-53CC8F2A8009EEFF",
      validFrom: "12/06/2025",
      validTo: "12/06/2028",
      keyAlgorithm: "RSA 2048-bit (SHA256)"
    },
    {
      subject: "NGUYỄN VĂN AN (GIÁM ĐỐC ĐIỀU HÀNH)",
      taxCode: "CCCD: 001095012345",
      organization: "Cá nhân - Việt PDF",
      issuer: "VIETTEL-CA G3",
      serial: "VIETTEL-CCAFE882B10023DA",
      validFrom: "01/01/2026",
      validTo: "01/01/2029",
      keyAlgorithm: "RSA 2048-bit (SHA256)"
    },
    {
      subject: "ĐỖ THỊ MAI (TRƯỞNG PHÒNG KẾ TOÁN)",
      taxCode: "MST: 0102030405-001",
      organization: "Viet PDF Tech Co., Ltd",
      issuer: "FPT-CA G4",
      serial: "FPT-88339AA2244BBEECC",
      validFrom: "15/03/2026",
      validTo: "15/03/2029",
      keyAlgorithm: "RSA 2048-bit (SHA256)"
    }
  ];

  // Find active doc object
  const activeDoc = docs.find(d => d.id === activeTabId) || null;

  // Global Keyboard Shortcuts Event Handler
  React.useEffect(() => {
    const handleGlobalKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement;
      if (
        target?.tagName === 'INPUT' || 
        target?.tagName === 'TEXTAREA' || 
        target?.isContentEditable
      ) {
        if (e.key === 'Escape') {
          target.blur();
        }
        return;
      }

      // Toggle Shortcuts help: F1 or Ctrl + /
      if (e.key === 'F1' || (e.ctrlKey && e.key === '/')) {
        e.preventDefault();
        setShowShortcutsModal(prev => !prev);
        return;
      }

      // Escape to close modals
      if (e.key === 'Escape') {
        if (showShortcutsModal) {
          setShowShortcutsModal(false);
          return;
        }
        if (showWatermarkModal) {
          setShowWatermarkModal(false);
          return;
        }
      }

      // Direct actions
      // Alt + H to go Home
      if (e.altKey && e.key.toLowerCase() === 'h') {
        e.preventDefault();
        setCurrentView('home');
        return;
      }

      if (currentView === 'viewer' && activeTabId) {
        // Zoom Controls: Ctrl + "=" and Ctrl + "-"
        if (e.ctrlKey && (e.key === '=' || e.key === '+')) {
          e.preventDefault();
          setZoomLevel(prev => Math.min(200, prev + 25));
          return;
        }
        if (e.ctrlKey && e.key === '-') {
          e.preventDefault();
          setZoomLevel(prev => Math.max(50, prev - 25));
          return;
        }
        if (e.ctrlKey && e.key === '0') {
          e.preventDefault();
          setZoomLevel(100);
          return;
        }

        // Arrow Key Pages (prev & next page)
        if (e.key === 'ArrowRight' || e.key === 'PageDown') {
          e.preventDefault();
          if (activeDoc && currentPageIndex < activeDoc.pagesCount - 1) {
            setCurrentPageIndex(prev => prev + 1);
          }
          return;
        }
        if (e.key === 'ArrowLeft' || e.key === 'PageUp') {
          e.preventDefault();
          if (currentPageIndex > 0) {
            setCurrentPageIndex(prev => prev - 1);
          }
          return;
        }

        // Ctrl + S to Save/Export PDF
        if (e.ctrlKey && e.key.toLowerCase() === 's') {
          e.preventDefault();
          handleConvertDoc('PDF');
          return;
        }

        // Ctrl + D to Favorite/Star PDF
        if (e.ctrlKey && e.key.toLowerCase() === 'd') {
          e.preventDefault();
          handleStarDoc(activeTabId);
          return;
        }

        // Ctrl + R to Rotate document
        if (e.ctrlKey && e.key.toLowerCase() === 'r') {
          e.preventDefault();
          handleRotatePages();
          return;
        }

        // Ctrl + K key to Toggle Gemini AI
        if (e.ctrlKey && e.key.toLowerCase() === 'k') {
          e.preventDefault();
          setAiSidebarOpen(prev => !prev);
          return;
        }

        // Ctrl + W or Alt + W to Open Watermark Setup Modal
        if ((e.ctrlKey && e.key.toLowerCase() === 'w') || (e.altKey && e.key.toLowerCase() === 'w')) {
          e.preventDefault();
          setShowWatermarkModal(true);
          return;
        }

        // Alt + [1 to 5] to Switch tabs
        if (e.altKey && ['1', '2', '3', '4', '5'].includes(e.key)) {
          e.preventDefault();
          const tabs: RibbonTab[] = ['home', 'comment', 'protect', 'convert', 'edit'];
          const idx = parseInt(e.key) - 1;
          if (tabs[idx]) {
            setActiveRibbonTab(tabs[idx]);
          }
          return;
        }
      }
    };

    window.addEventListener('keydown', handleGlobalKeyDown);
    return () => {
      window.removeEventListener('keydown', handleGlobalKeyDown);
    };
  }, [currentView, activeTabId, showShortcutsModal, showWatermarkModal, currentPageIndex, activeDoc]);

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

  // Watermark Apply & Remove Handlers
  const handleApplyWatermark = (text: string, color: string, opacity: number, rotation: number, fontSize: number) => {
    if (!activeTabId) return;
    setDocs(prevDocs => 
      prevDocs.map(d => {
        if (d.id !== activeTabId) return d;
        return {
          ...d,
          watermark: {
            text,
            color,
            opacity,
            rotation,
            fontSize
          },
          dateModified: new Date().toLocaleDateString('vi-VN') + " " + new Date().toLocaleTimeString('vi-VN')
        };
      })
    );
  };

  const handleRemoveWatermark = () => {
    if (!activeTabId) return;
    setDocs(prevDocs => 
      prevDocs.map(d => {
        if (d.id !== activeTabId) return d;
        const copy = { ...d };
        delete copy.watermark;
        return {
          ...copy,
          dateModified: new Date().toLocaleDateString('vi-VN') + " " + new Date().toLocaleTimeString('vi-VN')
        };
      })
    );
  };

  // Helper to add USB PKCS#11 log
  const addUsbLog = (msg: string) => {
    const timestamp = new Date().toLocaleTimeString('vi-VN');
    setUsbLogs(prev => [`[${timestamp}] ${msg}`, ...prev]);
  };

  // Connected to Desktop digital certificate PKCS11 Agent
  const handleConnectUsbAgent = () => {
    setUsbAgentConnected('connecting');
    setUsbLogs([]);
    addUsbLog("Bắt đầu khởi động yêu cầu kết nối localhost Desktop Agent...");
    addUsbLog("Kiểm tra WebSocket Server tại ws://127.0.0.1:23456...");

    // Try live local agent first!
    const ws = new WebSocket("ws://127.0.0.1:23456");
    let hasConnected = false;

    ws.onopen = () => {
      hasConnected = true;
      setUsbAgentConnected('connected');
      setUsbTokenInserted(true);
      setUsbStep('select');
      addUsbLog("KẾT NỐI THÀNH CÔNG: Đã phát hiện Việt PDF Desktop Agent đang chạy trực tiếp trên máy tính của bạn!");
      addUsbLog("Trạng thái: Đang lắng nghe luồng USB cryptoprovider...");
      addUsbLog("Danh mục chứng thư: PKCS#11 DLL loaded.");
    };

    ws.onerror = () => {
      if (!hasConnected) {
        addUsbLog("Cổng ws://127.0.0.1:23456 không phản hồi thiết lập.");
        addUsbLog("Chuyển hướng tự động về CHẾ ĐỘ GIẢ LẬP USB TOKEN (VẬT LÝ VIRTUAL PKI)...");
        
        setTimeout(() => {
          setUsbAgentConnected('connected');
          setUsbTokenInserted(true);
          setUsbStep('select');
          addUsbLog("Đã nạp thư viện Giả lập PKCS#11 Engine v2.4.");
          addUsbLog("Trạng thái: Có USB Token cắm ở Khe cắm số 1 (Slot ID: 0).");
          addUsbLog("Nhà cung cấp chứng thư số: VNPT-CA / Viettel-CA / FPT-CA.");
          addUsbLog(`Truy vấn tìm thấy ${virtualCerts.length} chứng thư số trong USB.`);
        }, 1200);
      }
    };
  };

  // Verify PIN
  const handleVerifyUsbPin = () => {
    if (usbPinCode === '12345678') {
      setUsbPinValid(true);
      addUsbLog("Mã PIN chính xác! Đang liên kết cặp Khóa Bí Mật RSA (CryptoKeyProvider)...");
      addUsbLog("Xác thực thành công. Vui lòng bấm đóng dấu trực tiếp lên Hợp đồng.");
      setUsbStep('ready');
      alert("Đăng nhập USB Token CA thành công! Bước tiếp: Chọn vị trí để ký.");
    } else {
      setUsbPinValid(false);
      addUsbLog("LỖI LOẠI TRỪ: Mã PIN không đúng. Vui lòng thử lại. (Sử dụng mã PIN mặc định giả lập là: 12345678)");
    }
  };

  const handleUnplugUsbToken = () => {
    setUsbTokenInserted(false);
    setUsbPinCode('');
    setUsbPinValid(null);
    setUsbStep('agent');
    setUsbAgentConnected('disconnected');
    setUsbLogs([]);
    addUsbLog("Đã rút thiết bị USB CA Token và đóng kênh kết nối.");
  };

  // Triggers placement state of USB sign tool
  const triggerPlacementOfUsbTokenSign = () => {
    if (!activeTabId) return;
    setUsbStep('placed');
    setActiveTool('signature');
    setShowUsbModal(false);
    addUsbLog("Chế độ nhấp thả chữ ký USB CA đã kích hoạt. Nhấp chuột vào bất cứ điểm nào trên PDF.");
    alert("Đã khóa khuôn chữ ký CA! Hãy nhấp bất cứ vị trí nào trên trang hợp đồng PDF của bạn để đóng dấu chìm chữ ký số chính văn.");
  };

  // Perform signing place
  const handleApplyUsbSignature = (pageX: number, pageY: number, pageIndex: number) => {
    if (!activeTabId) return;
    const cert = virtualCerts[selectedCertIndex];
    
    const newSig = {
      id: "sig-" + Date.now(),
      pageIndex,
      signerName: cert.subject,
      signerEmail: cert.taxCode,
      date: new Date().toLocaleString('vi-VN'),
      x: pageX,
      y: pageY,
      isUsbToken: true,
      usbTokenDetails: {
        certSubject: cert.subject,
        serialNumber: cert.serial,
        issuer: cert.issuer,
        signingTime: new Date().toLocaleString('vi-VN'),
        organization: cert.organization
      }
    };

    setDocs(prevDocs => 
      prevDocs.map(d => {
        if (d.id !== activeTabId) return d;
        return {
          ...d,
          annotations: {
            ...d.annotations,
            signatures: [...d.annotations.signatures, newSig]
          },
          dateModified: new Date().toLocaleDateString('vi-VN') + " " + new Date().toLocaleTimeString('vi-VN')
        };
      })
    );
    
    // Clear and restore state
    setUsbStep('agent');
    setUsbPinCode('');
    setUsbPinValid(null);
    addUsbLog("Đóng dấu chứng thư thành công.");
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

    if (usbStep === 'placed') {
      const cert = virtualCerts[selectedCertIndex];
      const usbSig: Signature = {
        ...signature,
        signerName: cert.subject,
        isUsbToken: true,
        usbTokenDetails: {
          certSubject: cert.subject,
          serialNumber: cert.serial,
          issuer: cert.issuer,
          signingTime: new Date().toLocaleString('vi-VN'),
          organization: cert.organization
        }
      };

      setDocs(prevDocs => 
        prevDocs.map(d => {
          if (d.id !== activeTabId) return d;
          return {
            ...d,
            annotations: {
              ...d.annotations,
              signatures: [...d.annotations.signatures, usbSig]
            },
            dateModified: new Date().toLocaleDateString('vi-VN') + " " + new Date().toLocaleTimeString('vi-VN')
          };
        })
      );

      setUsbStep('agent');
      setUsbPinCode('');
      setUsbPinValid(null);
      setActiveTool('hand');
      alert(`Khóa mật mã thành công! Đã ký số CA chính văn lên trang tài liệu với danh nghĩa "${cert.subject}".`);
      return;
    }

    const customSig: Signature = {
      ...signature,
      signerName: sigConfigName,
      signerEmail: sigConfigInfo,
      color: sigConfigColor,
      fontStyle: sigConfigFontStyle,
      svgPath: sigConfigType === 'draw' && sigConfigDrawnPath ? sigConfigDrawnPath : undefined,
    };

    setDocs(prevDocs => 
      prevDocs.map(d => {
        if (d.id !== activeTabId) return d;
        return {
          ...d,
          annotations: {
            ...d.annotations,
            signatures: [...d.annotations.signatures, customSig]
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

  const handleUpdateSignaturePosition = (pageIndex: number, sigId: string, x: number, y: number) => {
    if (!activeTabId) return;
    setDocs(prevDocs =>
      prevDocs.map(d => {
        if (d.id !== activeTabId) return d;
        return {
          ...d,
          annotations: {
            ...d.annotations,
            signatures: d.annotations.signatures.map(s => {
              if (s.id === sigId) {
                return { ...s, x, y };
              }
              return s;
            })
          }
        };
      })
    );
  };

  const handleUpdateStampPosition = (pageIndex: number, stampId: string, x: number, y: number) => {
    if (!activeTabId) return;
    setDocs(prevDocs =>
      prevDocs.map(d => {
        if (d.id !== activeTabId) return d;
        return {
          ...d,
          annotations: {
            ...d.annotations,
            stamps: d.annotations.stamps.map(s => {
              if (s.id === stampId) {
                return { ...s, x, y };
              }
              return s;
            })
          }
        };
      })
    );
  };

  const handleUpdatePageParagraph = (pageIndex: number, paragraphIndex: number, newText: string) => {
    if (!activeTabId) return;
    setDocs(prevDocs =>
      prevDocs.map(d => {
        if (d.id !== activeTabId) return d;
        const updatedPages = d.pages.map((page, idx) => {
          if (idx !== pageIndex) return page;
          const paragraphs = page.content.split('\n\n');
          paragraphs[paragraphIndex] = newText;
          return {
            ...page,
            content: paragraphs.join('\n\n')
          };
        });
        return {
          ...d,
          pages: updatedPages
        };
      })
    );
  };

  const handleUpdatePageTitle = (pageIndex: number, newTitle: string) => {
    if (!activeTabId) return;
    setDocs(prevDocs =>
      prevDocs.map(d => {
        if (d.id !== activeTabId) return d;
        const updatedPages = d.pages.map((page, idx) => {
          if (idx !== pageIndex) return page;
          return {
            ...page,
            title: newTitle
          };
        });
        return {
          ...d,
          pages: updatedPages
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
              onCompareDocs={() => setCurrentView('compare')}
            />
          </motion.div>
        ) : currentView === 'compare' ? (
          /* SIDE-BY-SIDE DOCUMENT COMPARER VIEWPORT */
          <motion.div
            key="document-comparer"
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.98 }}
            className="flex-1 h-full"
          >
            <DocumentComparer
              docs={docs}
              onClose={() => setCurrentView('home')}
              onOpenDoc={(docId) => {
                handleOpenDoc(docId);
                setCurrentView('viewer');
              }}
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

                {/* Quick side-by-side compare utility button */}
                <button
                  id="tab-btn-compare"
                  onClick={() => setCurrentView('compare')}
                  className="ml-1.5 px-2.5 py-1 text-slate-400 hover:text-white hover:bg-slate-800 rounded transition-colors flex items-center gap-1 text-[11px] font-black cursor-pointer bg-slate-800/40"
                  title="So sánh song song 2 tài liệu"
                >
                  <GitCompare className="w-3.5 h-3.5 text-violet-400" />
                  <span>So sánh</span>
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
              onWatermarkClick={() => setShowWatermarkModal(true)}
              onRemoveWatermarkClick={handleRemoveWatermark}
              hasWatermark={!!activeDoc?.watermark}
              onUsbSignClick={() => {
                setShowUsbModal(true);
                setUsbModalTab('sign');
              }}
              onSavePDF={() => handleConvertDoc('PDF')}
              onConfigureSignature={() => setShowSignatureConfigModal(true)}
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
                  onSavePDF={() => handleConvertDoc('PDF')}
                  onUpdateSignaturePosition={handleUpdateSignaturePosition}
                  onUpdateStampPosition={handleUpdateStampPosition}
                  onToolChange={setActiveTool}
                  onUpdatePageParagraph={handleUpdatePageParagraph}
                  onUpdatePageTitle={handleUpdatePageTitle}
                  sigConfig={{
                    name: sigConfigName,
                    email: sigConfigInfo,
                    type: sigConfigType,
                    drawnDataUrl: sigConfigDrawnPath,
                    fontStyle: sigConfigFontStyle,
                    color: sigConfigColor
                  }}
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
                  {exportProgress.completed 
                    ? (exportProgress.format === 'PDF' ? 'Đóng Gói Chữ Ký Thành Công!' : 'Chuyển Đổi Hoàn Tất!') 
                    : (exportProgress.format === 'PDF' ? 'Đang Đóng Gói & Bảo Mật PDF...' : `Đang Chuyển Đổi Sang ${exportProgress.format}`)}
                </h3>
                <p className="text-xs text-slate-500 mt-1">
                  {exportProgress.completed 
                    ? 'Tài liệu của bạn đã được kiểm duyệt mật mã và kết xuất thành công.' 
                    : (exportProgress.format === 'PDF' ? 'Hệ thống đang nhúng dấu mộc pháp lý và chữ ký bảo mật...' : 'Hệ thống Việt PDF đang bóc tách kết cấu tệp tin...')}
                </p>
              </div>

              {/* Progress bar */}
              <div className="space-y-1.5">
                <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                  <div 
                    className={`h-full transition-all duration-300 rounded-full ${exportProgress.format === 'PDF' ? 'bg-emerald-600' : 'bg-red-650'}`} 
                    style={{ width: `${exportProgress.progress}%`, backgroundColor: exportProgress.format === 'PDF' ? '#10b981' : '#da251d' }}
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
                      const suffix = exportProgress.format === 'PDF' ? '_signed.pdf' : `_converted.${exportProgress.format.toLowerCase()}`;
                      alert(`Đã khởi động tải xuống tệp: ${activeDoc?.fileTitle.replace('.pdf', '')}${suffix}`);
                    }}
                    className={`w-full py-2 text-white font-bold text-xs rounded-lg transition-all flex items-center justify-center gap-2 cursor-pointer ${
                      exportProgress.format === 'PDF' ? 'bg-emerald-600 hover:bg-emerald-700' : 'bg-slate-900 hover:bg-slate-800'
                    }`}
                  >
                    <Download className="w-3.5 h-3.5" />
                    Tải Tệp {exportProgress.format === 'PDF' ? 'PDF ĐÃ KÝ' : exportProgress.format} Ngay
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

      {/* 3. WATERMARK CONFIGURATION MODAL */}
      <AnimatePresence>
        {showWatermarkModal && (
          <div className="fixed inset-0 bg-black/50 backdrop-blur-3xs flex items-center justify-center z-50 p-4">
            <motion.div
              initial={{ scale: 0.95, opacity: 0, y: 15 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.95, opacity: 0, y: 15 }}
              className="bg-white border border-slate-200 rounded-2xl max-w-xl w-full shadow-2xl font-sans overflow-hidden flex flex-col md:flex-row h-[550px] md:h-[430px]"
            >
              {/* Left Side: Parameters Form */}
              <div className="flex-1 p-5 flex flex-col justify-between overflow-y-auto border-b md:border-b-0 md:border-r border-slate-100">
                <div className="space-y-4">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-lg bg-amber-50 text-amber-600 flex items-center justify-center">
                      <Sparkles className="w-4 h-4 text-amber-500 fill-amber-300" />
                    </div>
                    <div>
                      <h3 className="text-sm font-black text-slate-800 uppercase tracking-wider">Cấu Hình Watermark</h3>
                      <p className="text-[10px] text-slate-400 font-bold">Đóng dấu chìm bảo mật bản quyền tác giả</p>
                    </div>
                  </div>

                  {/* Text Input */}
                  <div className="space-y-1">
                    <label className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">Nội dung đóng dấu</label>
                    <input
                      type="text"
                      value={watermarkText}
                      onChange={(e) => setWatermarkText(e.target.value)}
                      placeholder="Nhập nội dung Watermark..."
                      className="w-full px-3 py-1.5 border border-slate-250 rounded-lg text-xs font-bold text-slate-800 focus:outline-none focus:ring-2 focus:ring-red-500/20 focus:border-red-500"
                    />
                    
                    {/* Suggestions list */}
                    <div className="flex flex-wrap gap-1 pt-1.5">
                      {['BẢN QUYỀN VIỆT PDF', 'BẢN MẬT', 'KHÔNG SAO CHÉP', 'DEMO ONLY'].map((suggestion) => (
                        <button
                          key={suggestion}
                          type="button"
                          onClick={() => setWatermarkText(suggestion)}
                          className="px-2 py-0.5 rounded bg-slate-100 hover:bg-slate-200 text-[10px] font-bold text-slate-500 transition-colors cursor-pointer"
                        >
                          {suggestion}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Color Selector */}
                  <div className="space-y-1">
                    <label className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">Màu sắc dấu chìm</label>
                    <div className="flex items-center space-x-2 pt-1">
                      {[
                        { code: '#cbd5e1', label: 'Bạc nhẹ' },
                        { code: '#94a3b8', label: 'Xám đậm' },
                        { code: '#ef4444', label: 'Đỏ tươi' },
                        { code: '#3b82f6', label: 'Xanh dương' },
                        { code: '#10b981', label: 'Xanh lá' },
                        { code: '#f97316', label: 'Cam bản quyền' }
                      ].map((colorObj) => (
                        <button
                          key={colorObj.code}
                          type="button"
                          onClick={() => setWatermarkColor(colorObj.code)}
                          className={`w-5 h-5 rounded-full border transition-all cursor-pointer flex items-center justify-center ${
                            watermarkColor === colorObj.code ? 'border-slate-800 ring-2 ring-slate-800/10 scale-110' : 'border-slate-200'
                          }`}
                          style={{ backgroundColor: colorObj.code }}
                          title={colorObj.label}
                        >
                          {watermarkColor === colorObj.code && (
                            <span className="w-1.5 h-1.5 bg-white rounded-full"></span>
                          )}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Size, Rotation and Opacity Controls in Grid */}
                  <div className="grid grid-cols-2 gap-3.5">
                    {/* Opacity */}
                    <div className="space-y-1">
                      <div className="flex justify-between text-[11px] font-bold text-slate-500">
                        <span className="uppercase tracking-wider">Độ mờ chìm</span>
                        <span className="font-mono text-slate-700">{Math.round(watermarkOpacity * 100)}%</span>
                      </div>
                      <input
                        type="range"
                        min="0.05"
                        max="0.5"
                        step="0.05"
                        value={watermarkOpacity}
                        onChange={(e) => setWatermarkOpacity(parseFloat(e.target.value))}
                        className="w-full accent-red-650 h-1.5 bg-slate-200 rounded-lg cursor-pointer"
                      />
                    </div>

                    {/* Font Size */}
                    <div className="space-y-1">
                      <div className="flex justify-between text-[11px] font-bold text-slate-500">
                        <span className="uppercase tracking-wider">Kích cỡ chữ</span>
                        <span className="font-mono text-slate-700">{watermarkFontSize}px</span>
                      </div>
                      <input
                        type="range"
                        min="20"
                        max="80"
                        value={watermarkFontSize}
                        onChange={(e) => setWatermarkFontSize(parseInt(e.target.value))}
                        className="w-full accent-red-650 h-1.5 bg-slate-200 rounded-lg cursor-pointer"
                      />
                    </div>

                    {/* Rotation Angle */}
                    <div className="space-y-1 col-span-2">
                      <div className="flex justify-between text-[11px] font-bold text-slate-500">
                        <span className="uppercase tracking-wider">Góc xoay chữ</span>
                        <span className="font-mono text-slate-700">{watermarkRotation}°</span>
                      </div>
                      <input
                        type="range"
                        min="-90"
                        max="90"
                        value={watermarkRotation}
                        onChange={(e) => setWatermarkRotation(parseInt(e.target.value))}
                        className="w-full accent-red-650 h-1.5 bg-slate-200 rounded-lg cursor-pointer"
                      />
                    </div>
                  </div>
                </div>

                {/* Form Buttons */}
                <div className="flex items-center space-x-2 pt-4">
                  <button
                    type="button"
                    onClick={() => setShowWatermarkModal(false)}
                    className="flex-1 py-1.5 border border-slate-200 text-xs font-bold text-slate-500 hover:bg-slate-50 rounded-lg transition-colors cursor-pointer"
                  >
                    Hủy Bỏ
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      handleApplyWatermark(
                        watermarkText,
                        watermarkColor,
                        watermarkOpacity,
                        watermarkRotation,
                        watermarkFontSize
                      );
                      setShowWatermarkModal(false);
                      alert("Đã thiết lập đóng dấu bản quyền Watermark chìm thành công trên toàn bộ trang của tài liệu!");
                    }}
                    className="flex-1 py-1.5 bg-red-600 hover:bg-red-700 text-white font-bold text-xs rounded-lg shadow-sm transition-colors cursor-pointer"
                  >
                    Áp Dụng Đấu Chìm
                  </button>
                </div>
              </div>

              {/* Right Side: Visual Mockup Live Preview */}
              <div className="w-full md:w-[220px] bg-slate-50 p-5 flex flex-col justify-center items-center select-none text-center">
                <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3 leading-none block">Xem trước thời gian thực</span>
                
                {/* Simulated A4 visual sheet */}
                <div className="w-[140px] h-[190px] bg-white border border-slate-200 shadow-md rounded-md relative p-2.5 overflow-hidden flex flex-col justify-between">
                  {/* Decorative lines to act as fake text blocks */}
                  <div className="space-y-1 z-1 pointer-events-none opacity-40">
                    <div className="h-1 bg-slate-200 rounded-xs w-full"></div>
                    <div className="h-1 bg-slate-200 rounded-xs w-[90%]"></div>
                    <div className="h-1 bg-slate-200 rounded-xs w-full"></div>
                    <div className="h-1 bg-slate-200 rounded-xs w-[80%]"></div>
                    <div className="h-1 bg-slate-200 rounded-xs w-[95%]"></div>
                  </div>

                  {/* Watermark overlay preview */}
                  <div 
                    className="absolute inset-0 flex items-center justify-center pointer-events-none overflow-hidden select-none"
                    style={{ opacity: watermarkOpacity }}
                  >
                    <span 
                      style={{
                        color: watermarkColor,
                        fontSize: `${watermarkFontSize * 0.32}px`, // scaling for mockup size
                        transform: `rotate(${watermarkRotation}deg)`,
                        fontWeight: 950,
                        whiteSpace: 'nowrap',
                        fontFamily: 'sans-serif'
                      }}
                      className="uppercase tracking-wider inline-block text-[10px]"
                    >
                      {watermarkText || 'BẢN QUYỀN'}
                    </span>
                  </div>

                  <div className="space-y-1 z-1 pointer-events-none opacity-40">
                    <div className="h-1 bg-slate-200 rounded-xs w-[85%]"></div>
                    <div className="h-1 bg-slate-200 rounded-xs w-full"></div>
                    <div className="h-1 bg-slate-200 rounded-xs w-[75%]"></div>
                  </div>
                </div>

                <p className="text-[9px] text-slate-400 mt-3 font-semibold px-2">
                  Dấu chìm tự động trải rộng nghiêng chéo trên tất cả các trang PDF hiện hữu.
                </p>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* FLOAT SHORTCUTS TRIGGER HELPER */}
      <div className="fixed bottom-4 right-4 z-40 flex items-center gap-2">
        <button
          onClick={() => setShowShortcutsModal(true)}
          className="bg-slate-900 hover:bg-slate-800 text-slate-100 p-2.5 rounded-full shadow-lg border border-slate-700 flex items-center gap-2 text-xs font-bold transition-all group cursor-pointer"
          style={{ boxShadow: '0 4px 12px rgba(0,0,0,0.15)' }}
          title="Bảng phím tắt nhanh (F1 hoặc Ctrl + /)"
        >
          <Keyboard className="w-4 h-4 text-yellow-400" />
          <span className="max-w-0 overflow-hidden group-hover:max-w-xs transition-all duration-300 ease-out whitespace-nowrap text-[11px] font-semibold text-slate-205">
            F1: Phím tắt nhanh
          </span>
        </button>
      </div>

      {/* KEYBOARD SHORTCUTS GUIDE MODAL */}
      <AnimatePresence>
        {showShortcutsModal && (
          <div className="fixed inset-0 bg-black/60 backdrop-blur-3xs flex items-center justify-center z-50 p-4">
            <motion.div
              initial={{ scale: 0.95, opacity: 0, y: 15 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.95, opacity: 0, y: 15 }}
              className="bg-white border border-slate-200 rounded-2xl max-w-2xl w-full shadow-2xl font-sans overflow-hidden flex flex-col h-[525px]"
            >
              {/* Header */}
              <div className="px-6 py-4 bg-slate-900 border-b border-slate-800 flex items-center justify-between text-white shrink-0">
                <div className="flex items-center space-x-3">
                  <div className="w-8 h-8 rounded-lg bg-yellow-500/10 text-yellow-400 flex items-center justify-center border border-yellow-500/20">
                    <Keyboard className="w-4 h-4 text-yellow-400" />
                  </div>
                  <div>
                    <h3 className="text-sm font-black text-slate-100 uppercase tracking-wider flex items-center gap-2">
                      Phím tắt Việt PDF 🇻🇳
                    </h3>
                    <p className="text-[10px] text-slate-400 font-bold">Thao tác siêu tốc không cần dùng chuột</p>
                  </div>
                </div>
                <button
                  onClick={() => setShowShortcutsModal(false)}
                  className="p-1.5 hover:bg-slate-800 rounded-lg transition-colors text-slate-400 hover:text-white cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Shortcuts content with categorization */}
              <div className="flex-1 overflow-y-auto p-6 space-y-6 bg-slate-50">
                {/* Category 1: Giao diện & Thao tác chung */}
                <div className="space-y-2.5">
                  <h4 className="text-[11px] font-black text-slate-400 uppercase tracking-widest border-b border-slate-200 pb-1">Giao diện & Thao tác chung</h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                    <div className="flex items-center justify-between p-2.5 bg-white border border-slate-150 rounded-xl text-xs font-medium">
                      <span className="text-slate-600">Mở bảng phím tắt này</span>
                      <div className="flex gap-1">
                        <kbd className="px-2 py-0.5 bg-slate-100 border border-slate-300 rounded font-mono text-[10px] font-bold text-slate-700 shadow-3xs">F1</kbd>
                        <span className="text-slate-400">hoặc</span>
                        <kbd className="px-1.5 py-0.5 bg-slate-100 border border-slate-300 rounded font-mono text-[10px] font-bold text-slate-700 shadow-3xs">Ctrl</kbd>
                        <span className="text-slate-400">+</span>
                        <kbd className="px-1.5 py-0.5 bg-slate-100 border border-slate-300 rounded font-mono text-[10px] font-bold text-slate-700 shadow-3xs">/</kbd>
                      </div>
                    </div>
                    <div className="flex items-center justify-between p-2.5 bg-white border border-slate-150 rounded-xl text-xs font-medium">
                      <span className="text-slate-600">Đóng cửa sổ / Thoát Modal</span>
                      <kbd className="px-1.5 py-0.5 bg-slate-100 border border-slate-300 rounded font-mono text-[10px] font-bold text-slate-700 shadow-3xs">Esc</kbd>
                    </div>
                    <div className="flex items-center justify-between p-2.5 bg-white border border-slate-150 rounded-xl text-xs font-medium">
                      <span className="text-slate-600">Quay lại màn hình Trang chủ</span>
                      <div className="flex gap-1 items-center">
                        <kbd className="px-1.5 py-0.5 bg-slate-100 border border-slate-300 rounded font-mono text-[10px] font-bold text-slate-700 shadow-3xs">Alt</kbd>
                        <span className="text-slate-400">+</span>
                        <kbd className="px-1.5 py-0.5 bg-slate-100 border border-slate-300 rounded font-mono text-[10px] font-bold text-slate-700 shadow-3xs">H</kbd>
                      </div>
                    </div>
                    <div className="flex items-center justify-between p-2.5 bg-white border border-slate-150 rounded-xl text-xs font-medium">
                      <span className="text-slate-600">Lưu / Xuất bản tệp PDF</span>
                      <div className="flex gap-1 items-center">
                        <kbd className="px-1.5 py-0.5 bg-slate-100 border border-slate-300 rounded font-mono text-[10px] font-bold text-slate-700 shadow-3xs">Ctrl</kbd>
                        <span className="text-slate-400">+</span>
                        <kbd className="px-1.5 py-0.5 bg-slate-100 border border-slate-300 rounded font-mono text-[10px] font-bold text-slate-700 shadow-3xs">S</kbd>
                      </div>
                    </div>
                    <div className="flex items-center justify-between p-2.5 bg-white border border-slate-150 rounded-xl text-xs font-medium">
                      <span className="text-slate-600">Yêu thích / Đánh dấu sao PDF</span>
                      <div className="flex gap-1 items-center">
                        <kbd className="px-1.5 py-0.5 bg-slate-100 border border-slate-300 rounded font-mono text-[10px] font-bold text-slate-700 shadow-3xs">Ctrl</kbd>
                        <span className="text-slate-400">+</span>
                        <kbd className="px-1.5 py-0.5 bg-slate-100 border border-slate-300 rounded font-mono text-[10px] font-bold text-slate-700 shadow-3xs">D</kbd>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Category 2: Đọc & Điều hướng tài liệu */}
                <div className="space-y-2.5">
                  <h4 className="text-[11px] font-black text-slate-400 uppercase tracking-widest border-b border-slate-200 pb-1">Xem & Di chuyển trong PDF</h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                    <div className="flex items-center justify-between p-2.5 bg-white border border-slate-150 rounded-xl text-xs font-medium">
                      <span className="text-slate-600 font-semibold">Trở về Trang trước</span>
                      <div className="flex gap-1">
                        <kbd className="px-1.5 py-0.5 bg-slate-100 border border-slate-300 rounded font-mono text-[10px] font-bold text-slate-700 shadow-3xs">←</kbd>
                        <span className="text-slate-400">hoặc</span>
                        <kbd className="px-1.5 py-0.5 bg-slate-100 border border-slate-300 rounded font-mono text-[10.5px] font-bold text-slate-700 shadow-3xs">PgUp</kbd>
                      </div>
                    </div>
                    <div className="flex items-center justify-between p-2.5 bg-white border border-slate-150 rounded-xl text-xs font-medium">
                      <span className="text-slate-600 font-semibold">Sang Trang tiếp theo</span>
                      <div className="flex gap-1">
                        <kbd className="px-1.5 py-0.5 bg-slate-100 border border-slate-300 rounded font-mono text-[10px] font-bold text-slate-700 shadow-3xs">→</kbd>
                        <span className="text-slate-400">hoặc</span>
                        <kbd className="px-1.5 py-0.5 bg-slate-100 border border-slate-300 rounded font-mono text-[10px] font-bold text-slate-700 shadow-3xs">PgDn</kbd>
                      </div>
                    </div>
                    <div className="flex items-center justify-between p-2.5 bg-white border border-slate-150 rounded-xl text-xs font-medium">
                      <span className="text-slate-600">Phóng to trang tài liệu (+25%)</span>
                      <div className="flex gap-1 items-center">
                        <kbd className="px-1.5 py-0.5 bg-slate-100 border border-slate-300 rounded font-mono text-[10px] font-bold text-slate-700 shadow-3xs">Ctrl</kbd>
                        <span className="text-slate-400">+</span>
                        <kbd className="px-1.5 py-0.5 bg-slate-100 border border-slate-300 rounded font-mono text-[10px] font-bold text-slate-700 shadow-3xs">+</kbd>
                      </div>
                    </div>
                    <div className="flex items-center justify-between p-2.5 bg-white border border-slate-150 rounded-xl text-xs font-medium">
                      <span className="text-slate-600">Thu nhỏ trang tài liệu (-25%)</span>
                      <div className="flex gap-1 items-center">
                        <kbd className="px-1.5 py-0.5 bg-slate-100 border border-slate-300 rounded font-mono text-[10px] font-bold text-slate-700 shadow-3xs">Ctrl</kbd>
                        <span className="text-slate-400">+</span>
                        <kbd className="px-1.5 py-0.5 bg-slate-100 border border-slate-300 rounded font-mono text-[10px] font-bold text-slate-700 shadow-3xs">-</kbd>
                      </div>
                    </div>
                    <div className="flex items-center justify-between p-2.5 bg-white border border-slate-150 rounded-xl text-xs font-medium">
                      <span className="text-slate-600">Đưa trang về Zoom 100% chuẩn</span>
                      <div className="flex gap-1 items-center">
                        <kbd className="px-1.5 py-0.5 bg-slate-100 border border-slate-300 rounded font-mono text-[10px] font-bold text-slate-700 shadow-3xs">Ctrl</kbd>
                        <span className="text-slate-400">+</span>
                        <kbd className="px-1.5 py-0.5 bg-slate-100 border border-slate-300 rounded font-mono text-[10px] font-bold text-slate-700 shadow-3xs">0</kbd>
                      </div>
                    </div>
                    <div className="flex items-center justify-between p-2.5 bg-white border border-slate-150 rounded-xl text-xs font-medium">
                      <span className="text-slate-600">Xoay trang tài liệu 90 độ</span>
                      <div className="flex gap-1 items-center">
                        <kbd className="px-1.5 py-0.5 bg-slate-100 border border-slate-300 rounded font-mono text-[10px] font-bold text-slate-700 shadow-3xs">Ctrl</kbd>
                        <span className="text-slate-400">+</span>
                        <kbd className="px-1.5 py-0.5 bg-slate-100 border border-slate-300 rounded font-mono text-[10px] font-bold text-slate-700 shadow-3xs">R</kbd>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Category 3: Tính năng nâng cao */}
                <div className="space-y-2.5">
                  <h4 className="text-[11px] font-black text-slate-400 uppercase tracking-widest border-b border-slate-200 pb-1">Công cụ cao cấp & Trợ lý</h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                    <div className="flex items-center justify-between p-2.5 bg-white border border-slate-150 rounded-xl text-xs font-medium">
                      <span className="text-slate-600">Trợ lý AI Gemini (Bật / Tắt)</span>
                      <div className="flex gap-1 items-center">
                        <kbd className="px-1.5 py-0.5 bg-slate-100 border border-slate-300 rounded font-mono text-[10px] font-bold text-slate-700 shadow-3xs">Ctrl</kbd>
                        <span className="text-slate-400">+</span>
                        <kbd className="px-1.5 py-0.5 bg-slate-100 border border-slate-300 rounded font-mono text-[10px] font-bold text-slate-700 shadow-3xs">K</kbd>
                      </div>
                    </div>
                    <div className="flex items-center justify-between p-2.5 bg-white border border-slate-150 rounded-xl text-xs font-medium">
                      <span className="text-slate-600">Đóng dấu chìm Watermark chéo</span>
                      <div className="flex gap-1 items-center">
                        <kbd className="px-1.5 py-0.5 bg-slate-100 border border-slate-300 rounded font-mono text-[10px] font-bold text-slate-700 shadow-3xs">Ctrl</kbd>
                        <span className="text-slate-400">+</span>
                        <kbd className="px-1.5 py-0.5 bg-slate-100 border border-slate-300 rounded font-mono text-[10px] font-bold text-slate-700 shadow-3xs">W</kbd>
                      </div>
                    </div>
                    <div className="col-span-1 md:col-span-2 flex items-center justify-between p-2.5 bg-white border border-slate-150 rounded-xl text-xs font-medium">
                      <span className="text-slate-600 font-bold text-slate-800">Chọn Tab Thanh Công cụ nhanh 🌟</span>
                      <div className="flex gap-1 items-center bg-slate-50 px-2 py-1 rounded-lg border border-slate-200">
                        <kbd className="px-1.5 py-0.5 bg-white border border-slate-300 rounded font-mono text-[10px] font-bold text-slate-700 shadow-3xs">Alt</kbd>
                        <span className="text-slate-400">+</span>
                        <kbd className="px-1.5 py-0.5 bg-white border border-slate-300 rounded font-mono text-[10px] font-bold text-slate-700 shadow-3xs">1 ~ 5</kbd>
                        <span className="text-[10px] text-slate-400 ml-2">(1: Trang chủ, 2: Chú giải, 3: Bảo vệ, ...)</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Informative Footer */}
              <div className="px-6 py-4 bg-slate-100 border-t border-slate-200 text-center shrink-0">
                <p className="text-[10.5px] font-bold text-slate-500">
                  Mẹo: Nhấn các phím chức năng khi đang mở tài liệu PDF để thao tác mượt mà như chuyên gia văn phòng!
                </p>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Signature Configuration and Drawing Pad Modal */}
      <SignatureConfigModal
        isOpen={showSignatureConfigModal}
        onClose={() => setShowSignatureConfigModal(false)}
        initialName={sigConfigName}
        initialInfo={sigConfigInfo}
        initialColor={sigConfigColor}
        initialFontStyle={sigConfigFontStyle}
        onSave={(cfg) => {
          setSigConfigName(cfg.name);
          setSigConfigInfo(cfg.info);
          setSigConfigType(cfg.type);
          setSigConfigDrawnPath(cfg.drawnDataUrl);
          setSigConfigFontStyle(cfg.fontStyle);
          setSigConfigColor(cfg.color);
          
          // Switch to signature tool to drop
          setActiveTool('signature');
          alert("Thiết lập chữ ký hoàn tất! Nhấp chuột vào vị trí bất kỳ trên trang tài liệu để đặt chữ ký vừa thiết kế xuống.");
        }}
      />
    </div>
  );
}
