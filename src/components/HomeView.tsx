import React, { useState } from 'react';
import { 
  FileText, Star, Cloud, Trash2, Search, Upload, Plus, 
  FileCode, Layers, Minimize, HelpCircle, Clock, Moon, Sun, 
  ChevronRight, Sparkles, FolderOpen, ArrowRight, X, Check,
  Activity, Play, RotateCw, GitCompare
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { PDFDoc } from '../types';

interface HomeViewProps {
  docs: PDFDoc[];
  onOpenDoc: (docId: string) => void;
  onStarDoc: (docId: string) => void;
  onCreateNewDoc: (title: string, content: string) => void;
  onMergeDocs: (selectedDocIds: string[], newTitle: string) => void;
  onCompressDoc: (docId: string, ratio: number) => void;
  onCompareDocs: () => void;
}

export default function HomeView({ 
  docs, 
  onOpenDoc, 
  onStarDoc, 
  onCreateNewDoc,
  onMergeDocs,
  onCompressDoc,
  onCompareDocs
}: HomeViewProps) {
  const [activeCategory, setActiveCategory] = useState<'recent' | 'starred' | 'cloud' | 'trash'>('recent');
  const [searchQuery, setSearchQuery] = useState('');
  
  // Create Modal
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newDocTitle, setNewDocTitle] = useState('');
  const [newDocContent, setNewDocContent] = useState('');

  // 1. Merge PDFs Modal States
  const [showMergeModal, setShowMergeModal] = useState(false);
  const [selectedDocsToMerge, setSelectedDocsToMerge] = useState<string[]>([]);
  const [mergedDocTitle, setMergedDocTitle] = useState('');
  const [isMerging, setIsMerging] = useState(false);
  const [mergeProgress, setMergeProgress] = useState(0);

  // 2. Compress PDF Modal States
  const [showCompressModal, setShowCompressModal] = useState(false);
  const [selectedDocToCompress, setSelectedDocToCompress] = useState('');
  const [compressionRatio, setCompressionRatio] = useState<number>(0.5);
  const [isCompressing, setIsCompressing] = useState(false);
  const [compressProgress, setCompressProgress] = useState(0);
  const [compressLogs, setCompressLogs] = useState<string[]>([]);

  // Filtering documents
  const filteredDocs = docs
    .filter(doc => {
      // Filter by sidebar category
      if (activeCategory === 'starred') return doc.isStarred;
      if (activeCategory === 'cloud') return doc.category === 'cloud';
      if (activeCategory === 'trash') return doc.category === 'trash';
      // Default recent: return recent or cloud/starred ones
      return doc.category !== 'trash';
    })
    .filter(doc => 
      doc.fileTitle.toLowerCase().includes(searchQuery.toLowerCase())
    );

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newDocTitle.trim()) return;
    onCreateNewDoc(
      newDocTitle.endsWith('.pdf') ? newDocTitle : `${newDocTitle}.pdf`,
      newDocContent || 'Tài liệu trống tạo bởi người dùng.'
    );
    setShowCreateModal(false);
    setNewDocTitle('');
    setNewDocContent('');
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    
    // Simulate uploading a file
    onCreateNewDoc(
      file.name,
      `Nội dung tài liệu PDF mô phỏng cho tệp tải lên: ${file.name}\nTệp này đã được tải và sẵn sàng sử dụng trong ứng dụng Việt PDF 🇻🇳 Việt Nam Desktop.\nKích thước: ${(file.size / 1024).toFixed(1)} KB.\nLoại tệp: ${file.type || 'Ứng dụng PDF'}.`
    );
  };

  return (
    <div className="flex h-screen w-full bg-slate-50 text-slate-800 font-sans overflow-hidden select-none">
      {/* WINDOWS SIDEBAR */}
      <div className="w-64 bg-slate-900 text-white flex flex-col justify-between border-r border-slate-800 shrink-0">
        <div>
          {/* Logo Brand Header */}
          <div className="p-5 border-b border-slate-800 flex items-center space-x-3">
            <div className="w-10 h-10 bg-gradient-to-tr from-red-700 to-red-500 rounded-xl flex items-center justify-center shadow-lg shadow-red-650/40 border border-red-500/20 shrink-0">
              <svg viewBox="0 0 100 100" fill="none" className="w-8 h-8 select-none" xmlns="http://www.w3.org/2000/svg">
                <defs>
                  <linearGradient id="gold-grad" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#ffe066" />
                    <stop offset="50%" stopColor="#f59e0b" />
                    <stop offset="100%" stopColor="#b45309" />
                  </linearGradient>
                </defs>
                <circle cx="50" cy="50" r="46" stroke="url(#gold-grad)" strokeWidth="1.2" className="opacity-30" />
                <circle cx="50" cy="50" r="40" stroke="url(#gold-grad)" strokeWidth="0.8" strokeDasharray="2 2" className="opacity-40" />
                <g className="opacity-20" stroke="url(#gold-grad)" strokeWidth="0.8">
                  <path d="M50,14 L50,86 M14,50 L86,50 M24,24 L76,76 M24,76 L76,24" />
                </g>
                <path 
                  d="M50,80 C40,75 22,50 14,24 C23,38 38,55 46,65 C45,55 40,42 34,26 C41,40 47,54 49,60 C48,45 44,32 40,16 C47,32 50,48 50,56" 
                  stroke="url(#gold-grad)" 
                  strokeWidth="2.5" 
                  strokeLinecap="round" 
                  strokeLinejoin="round" 
                />
                <path 
                  d="M50,80 C60,75 78,50 86,24 C77,38 62,55 54,65 C55,55 60,42 66,26 C59,40 53,54 51,60 C52,45 56,32 60,16 C53,32 50,48 50,56" 
                  stroke="url(#gold-grad)" 
                  strokeWidth="2.5" 
                  strokeLinecap="round" 
                  strokeLinejoin="round" 
                />
                <path 
                  d="M50,80 C50,70 51,56 50,48 C49,42 47,36 49,30 C50,26 53,24 55,21 C57,18 56,15 53,15 C49,15 47,19 46,24 C45,28 47,33 48,39 L48,58 Z" 
                  fill="#ffffff" 
                />
                <path 
                  d="M55,21 C62,19 72,17 80,16 C72,21 63,22 56,23" 
                  stroke="#ffffff" 
                  strokeWidth="1.5" 
                  strokeLinecap="round" 
                />
                <circle cx="51.5" cy="21.5" r="1.2" fill="#ef4444" />
              </svg>
            </div>
            <div>
              <h1 className="font-bold text-sm tracking-tight text-slate-100 flex items-center gap-1.5">
                Việt PDF <span className="text-[13px] animate-pulse">🇻🇳</span>
              </h1>
              <p className="text-[10px] text-yellow-450 font-black tracking-wider uppercase">V-Crane Edition</p>
            </div>
          </div>

          <div className="p-3">
            <button 
              onClick={() => setShowCreateModal(true)}
              className="w-full py-2.5 px-4 bg-red-600 hover:bg-red-700 transition-colors rounded-lg flex items-center justify-center gap-2 text-sm font-semibold text-white shadow-md shadow-red-600/20 cursor-pointer"
            >
              <Plus className="w-4 h-4 text-yellow-300" />
              Sổ tay PDF Mới
            </button>
          </div>

          {/* Navigation Items */}
          <nav className="px-3 py-2 space-y-1">
            <h2 className="px-3 text-[10px] font-bold text-slate-400 tracking-wider uppercase mb-2">Thư viện của tôi</h2>
            
            <button
              id="sidebar-recent-btn"
              onClick={() => setActiveCategory('recent')}
              className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-sm transition-all duration-200 cursor-pointer ${
                activeCategory === 'recent'
                  ? 'bg-slate-800 text-yellow-400 font-medium'
                  : 'text-slate-300 hover:bg-slate-800/50'
              }`}
            >
              <div className="flex items-center gap-3">
                <Clock className="w-4.5 h-4.5" />
                <span>Tập tin gần đây</span>
              </div>
              <ChevronRight className="w-3.5 h-3.5 opacity-50" />
            </button>

            <button
              id="sidebar-starred-btn"
              onClick={() => setActiveCategory('starred')}
              className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-sm transition-all duration-200 cursor-pointer ${
                activeCategory === 'starred'
                  ? 'bg-slate-800 text-yellow-400 font-medium'
                  : 'text-slate-300 hover:bg-slate-800/50'
              }`}
            >
              <div className="flex items-center gap-3">
                <Star className="w-4.5 h-4.5 text-yellow-500 fill-yellow-500" />
                <span>Đã đánh dấu</span>
              </div>
              <ChevronRight className="w-3.5 h-3.5 opacity-50" />
            </button>

            <button
              id="sidebar-cloud-btn"
              onClick={() => setActiveCategory('cloud')}
              className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-sm transition-all duration-200 cursor-pointer ${
                activeCategory === 'cloud'
                  ? 'bg-slate-800 text-yellow-400 font-medium'
                  : 'text-slate-300 hover:bg-slate-800/50'
              }`}
            >
              <div className="flex items-center gap-3">
                <Cloud className="w-4.5 h-4.5 text-blue-400" />
                <span>Lưu trữ đám mây</span>
              </div>
              <ChevronRight className="w-3.5 h-3.5 opacity-50" />
            </button>

            <button
              id="sidebar-trash-btn"
              onClick={() => setActiveCategory('trash')}
              className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-sm transition-all duration-200 cursor-pointer ${
                activeCategory === 'trash'
                  ? 'bg-slate-800 text-yellow-400 font-medium'
                  : 'text-slate-300 hover:bg-slate-800/50'
              }`}
            >
              <div className="flex items-center gap-3">
                <Trash2 className="w-4.5 h-4.5" />
                <span>Thùng rác</span>
              </div>
              <ChevronRight className="w-3.5 h-3.5 opacity-50" />
            </button>
          </nav>

          {/* Quick upload card */}
          <div className="mx-4 mt-6 p-4 bg-slate-800/60 rounded-xl border border-slate-800 text-center relative overflow-hidden group">
            <div className="absolute top-0 right-0 w-16 h-16 bg-red-600/10 rounded-full blur-xl group-hover:scale-150 transition-transform"></div>
            <Upload className="w-8 h-8 text-yellow-400 mx-auto mb-2" />
            <span className="block text-xs font-semibold text-slate-100">Kéo tệp của bạn</span>
            <span className="block text-[10px] text-slate-400 mt-1 mb-3">Hỗ trợ ảnh PDF, JPG hoặc TXT</span>
            <label className="inline-block px-3 py-1.5 bg-red-650 hover:bg-red-600 transition-colors text-xs text-white font-medium rounded-md cursor-pointer">
              Chọn từ máy tính
              <input 
                type="file" 
                onChange={handleFileUpload} 
                accept=".pdf,.txt,.jpg,.jpeg,.png" 
                className="hidden" 
              />
            </label>
          </div>
        </div>

        {/* Windows User profile / bottom */}
        <div className="p-4 border-t border-slate-800 flex items-center justify-between bg-slate-950/40">
          <div className="flex items-center space-x-3">
            <div className="w-8 h-8 bg-gradient-to-tr from-red-600 to-yellow-500 text-slate-950 font-bold text-xs rounded-full flex items-center justify-center shadow">
              VQ
            </div>
            <div>
              <p className="text-xs font-semibold text-slate-200">Quốc Quyết</p>
              <p className="text-[10px] text-slate-500">Mã máy: WIN11-PRO</p>
            </div>
          </div>
          <HelpCircle className="w-4 h-4 text-slate-400 hover:text-white cursor-pointer" />
        </div>
      </div>

      {/* CORE WORKSPACE CONTENT */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* TOP BAR / NAVIGATION HEADER */}
        <header className="h-16 bg-white border-b border-slate-200 flex items-center justify-between px-8 shrink-0">
          <div className="flex items-center space-x-6 flex-1 max-w-lg">
            <div className="relative w-full">
              <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-slate-400">
                <Search className="w-4 h-4" />
              </span>
              <input
                id="file-search-input"
                type="text"
                placeholder="Tìm kiếm tài liệu PDF gần đây theo tiêu đề..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-9 pr-4 py-2 bg-slate-100 border border-transparent rounded-lg text-sm text-slate-800 placeholder-slate-400 focus:outline-none focus:bg-white focus:border-slate-300 transition-all font-medium"
              />
            </div>
          </div>

          <div className="flex items-center space-x-4">
            <div className="hidden md:flex items-center space-x-2 bg-slate-100 px-3 py-1.5 rounded-lg text-xs font-semibold text-slate-600">
              <Sparkles className="w-3.5 h-3.5 text-red-650" style={{ color: '#da251d' }} />
              <span>Chế độ: Việt Nam Desktop</span>
            </div>
            <div className="h-4 w-[1px] bg-slate-200"></div>
            <span className="text-xs font-semibold text-slate-500">Local Time: 13:36:00</span>
          </div>
        </header>

        {/* WORKSPACE SCROLL CONTAINER */}
        <main className="flex-1 overflow-y-auto p-8">
          {/* QUICK ACTION BENTO PANELS */}
          <div className="mb-8 font-sans">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-base font-bold text-slate-900 tracking-tight flex items-center gap-2">
                <FolderOpen className="w-4.5 h-4.5 text-red-650" style={{ color: '#da251d' }} />
                Công cụ & Tính năng Văn phòng nhanh
              </h2>
            </div>
            <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
              {/* Box 1 */}
              <div 
                onClick={() => setShowCreateModal(true)}
                className="p-5 bg-white rounded-xl border border-slate-200 shadow-sm hover:shadow-md transition-all duration-200 cursor-pointer hover:border-red-200 group relative overflow-hidden"
              >
                <div className="w-10 h-10 rounded-lg bg-red-50 text-red-600 flex items-center justify-center mb-3">
                  <Plus className="w-5 h-5 text-red-600" />
                </div>
                <h3 className="text-sm font-bold text-slate-800 border-none">Tạo tài liệu mới</h3>
                <p className="text-xs text-slate-500 mt-1">Soạn thảo nhanh và lưu về PDF</p>
                <div className="absolute right-3 bottom-3 opacity-0 group-hover:opacity-100 transition-opacity">
                  <ArrowRight className="w-4 h-4 text-red-600" />
                </div>
              </div>

              {/* Box 2 (Ghép & Sáp nhập tệp) */}
              <div 
                onClick={() => {
                  setMergedDocTitle(`Ghep-tai-lieu-${Date.now().toString().slice(-4)}.pdf`);
                  setSelectedDocsToMerge([]);
                  setShowMergeModal(true);
                }}
                className="p-5 bg-white rounded-xl border border-slate-200 shadow-sm hover:shadow-md transition-all duration-200 cursor-pointer hover:border-blue-300 group relative overflow-hidden animate-fade-in"
              >
                <div className="w-10 h-10 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center mb-3">
                  <Layers className="w-5 h-5" />
                </div>
                <h3 className="text-sm font-bold text-slate-800 flex items-center gap-1.5">
                  Ghép & Trộn tệp <span className="text-[10px] text-blue-600 bg-blue-50 px-1 rounded-sm border border-blue-100 font-extrabold">NEW</span>
                </h3>
                <p className="text-xs text-slate-500 mt-1">Kết hợp các trang nhanh chóng</p>
                <div className="absolute right-3 bottom-3 opacity-0 group-hover:opacity-100 transition-opacity">
                  <ArrowRight className="w-4 h-4 text-blue-500" />
                </div>
              </div>

              {/* Box 3 (Nén tệp) */}
              <div 
                onClick={() => {
                  if (docs.length > 0) {
                    setSelectedDocToCompress(docs[0].id);
                  }
                  setShowCompressModal(true);
                }}
                className="p-5 bg-white rounded-xl border border-slate-200 shadow-sm hover:shadow-md transition-all duration-200 cursor-pointer hover:border-emerald-300 group relative overflow-hidden animate-fade-in"
              >
                <div className="w-10 h-10 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center mb-3">
                  <Minimize className="w-5 h-5" />
                </div>
                <h3 className="text-sm font-bold text-slate-800 flex items-center gap-1.5">
                  Nén Việt PDF <span className="text-[10px] text-emerald-600 bg-emerald-50 px-1 rounded-sm border border-emerald-100 font-extrabold">NEW</span>
                </h3>
                <p className="text-xs text-slate-500 mt-1">Giảm dung lượng không vỡ ảnh</p>
                <div className="absolute right-3 bottom-3 opacity-0 group-hover:opacity-100 transition-opacity">
                  <ArrowRight className="w-4 h-4 text-emerald-500" />
                </div>
              </div>

              {/* Box 4 (Comparison Tool) */}
              <div 
                onClick={onCompareDocs}
                className="p-5 bg-white rounded-xl border border-slate-200 shadow-sm hover:shadow-md transition-all duration-200 cursor-pointer hover:border-violet-300 group relative overflow-hidden animate-fade-in"
              >
                <div className="w-10 h-10 rounded-lg bg-violet-50 text-violet-600 flex items-center justify-center mb-3">
                  <GitCompare className="w-5 h-5" />
                </div>
                <h3 className="text-sm font-bold text-slate-800 flex items-center gap-1.5">
                  So sánh song song <span className="text-[10px] text-violet-600 bg-violet-50 px-1 rounded-sm border border-violet-100 font-extrabold">NEW</span>
                </h3>
                <p className="text-xs text-slate-500 mt-1">Đối soán văn bản sai lệch</p>
                <div className="absolute right-3 bottom-3 opacity-0 group-hover:opacity-100 transition-opacity">
                  <ArrowRight className="w-4 h-4 text-violet-500" />
                </div>
              </div>

              {/* Box 5 */}
              <div 
                onClick={() => {
                  if (docs.length > 0) {
                    onOpenDoc(docs[0].id);
                  }
                }}
                className="p-5 bg-gradient-to-br from-slate-900 to-slate-800 rounded-xl border border-slate-800 shadow-sm hover:shadow-md transition-all duration-200 cursor-pointer group relative overflow-hidden"
              >
                <div className="w-10 h-10 rounded-lg bg-red-600 text-white flex items-center justify-center mb-3 shadow-lg shadow-red-650/20">
                  <Sparkles className="w-5 h-5 fill-yellow-400 text-yellow-400" />
                </div>
                <h3 className="text-sm font-bold text-white">Trợ lý AI Gemini</h3>
                <p className="text-xs text-slate-305 mt-1">Dịch và tóm tắt tệp tức thì</p>
                <div className="absolute right-3 bottom-3 text-yellow-400">
                  <ChevronRight className="w-4 h-4" />
                </div>
              </div>
            </div>
          </div>

          {/* MAIN GRID SHOWING LARGE COVER THUMBNAILS */}
          <div>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-base font-bold text-slate-900 tracking-tight flex items-center gap-2">
                <FileText className="w-4.5 h-4.5 text-slate-600" />
                {activeCategory === 'recent' && "Các tệp mở gần đây"}
                {activeCategory === 'starred' && "Các tệp đã lưu dấu sao"}
                {activeCategory === 'cloud' && "Bộ lưu trữ đám mây"}
                {activeCategory === 'trash' && "Thùng rác tài liệu"}
                <span className="text-[11px] font-semibold text-slate-400 bg-slate-100 border border-slate-200 px-2 py-0.5 rounded-full ml-1">
                  {filteredDocs.length} tệp
                </span>
              </h2>
            </div>

            {filteredDocs.length === 0 ? (
              <div className="p-16 border-2 border-dashed border-slate-200 rounded-2xl text-center bg-white">
                <FileText className="w-12 h-12 text-slate-300 mx-auto mb-3" />
                <h3 className="text-sm font-bold text-slate-800">Không tìm thấy tài liệu phù hợp</h3>
                <p className="text-xs text-slate-400 mt-1 max-w-xs mx-auto">
                  Hãy thử gõ cụm từ khác hoặc nhấp vào nút sổ tay PDF mới ở thanh bên để tạo một tài liệu kiểm thử!
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-3 gap-6">
                <AnimatePresence mode="popLayout">
                  {filteredDocs.map((doc, index) => {
                    // Decide preview representation
                    let coverTheme = "from-red-500 via-rose-600 to-red-700";
                    if (doc.id.includes("taichinh") || doc.id.includes("tai-chinh")) {
                      coverTheme = "from-emerald-500 via-teal-600 to-emerald-700";
                    } else if (doc.id.includes("huong-dan")) {
                      coverTheme = "from-orange-500 via-amber-600 to-orange-700";
                    } else if (doc.id.includes("hop-dong")) {
                      coverTheme = "from-indigo-500 via-blue-600 to-indigo-700";
                    } else if (doc.id.includes("merged")) {
                      coverTheme = "from-sky-500 via-indigo-600 to-blue-700";
                    }

                    return (
                      <motion.div
                        key={doc.id}
                        layoutId={`doc-card-${doc.id}`}
                        initial={{ opacity: 0, y: 15 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.95 }}
                        transition={{ duration: 0.2, delay: index * 0.05 }}
                        onDoubleClick={() => onOpenDoc(doc.id)}
                        className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-sm hover:shadow-lg hover:border-slate-300 transition-all group flex flex-col h-[270px] cursor-pointer"
                      >
                        {/* Big preview area of page cover */}
                        <div className={`h-40 bg-gradient-to-br ${coverTheme} p-4 flex flex-col justify-between relative`}>
                          {/* Top row */}
                          <div className="flex items-center justify-between">
                            <span className="text-[10px] font-bold tracking-wider px-2 py-0.5 bg-black/35 text-white/90 rounded-md backdrop-blur-xs uppercase">
                              PDF DOCUMENT
                            </span>
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                onStarDoc(doc.id);
                              }}
                              className="p-1 px-1.5 rounded-lg bg-black/20 hover:bg-black/35 transition-colors text-white cursor-pointer"
                            >
                              <Star className={`w-4 h-4 ${doc.isStarred ? 'text-amber-400 fill-amber-400' : 'text-white/60'}`} />
                            </button>
                          </div>

                          {/* Preview paper background visual representation */}
                          <div className="self-center flex flex-col items-center justify-center p-3 text-center my-auto">
                            <div className="bg-white/10 backdrop-blur-md rounded-lg p-2.5 shadow-lg max-w-[200px] border border-white/15">
                              <p className="text-white font-bold text-xs line-clamp-2 leading-snug">
                                {doc.fileTitle}
                              </p>
                            </div>
                          </div>

                          {/* Pages and tag info under overlay */}
                          <div className="flex items-center justify-between text-[11px] text-white/80 mt-auto">
                            <span>Sửa đổi: {doc.dateModified.split(' ')[0]}</span>
                            <span className="font-semibold bg-white/20 px-2 py-0.5 rounded">
                              {doc.pagesCount} Trang
                            </span>
                          </div>
                        </div>

                        {/* Text Details Area */}
                        <div className="p-4 flex-1 flex flex-col justify-between">
                          <div>
                            <h3 
                              onClick={() => onOpenDoc(doc.id)} 
                              className="font-bold text-sm text-slate-800 line-clamp-1 hover:text-red-600 transition-colors"
                            >
                              {doc.fileTitle}
                            </h3>
                            <div className="flex items-center space-x-2 text-xs text-slate-400 mt-1">
                              <span className="font-semibold text-emerald-600 bg-emerald-50 px-1.5 py-0.2 rounded-md">Size: {doc.fileSize}</span>
                              <span>•</span>
                              <span>{doc.isStarred ? 'Đã ghim sao' : 'Lưu trữ cục bộ'}</span>
                            </div>
                          </div>

                          <div className="flex items-center justify-between pt-2 border-t border-slate-100">
                            <span className="text-[11px] text-slate-400 italic">Nhấp đúp hoặc bấm mở</span>
                            <button
                              onClick={() => onOpenDoc(doc.id)}
                              className="px-3.5 py-1.5 bg-red-600 hover:bg-red-700 font-bold text-xs text-white rounded-lg transition-colors cursor-pointer"
                            >
                              Đọc PDF
                            </button>
                          </div>
                        </div>
                      </motion.div>
                    );
                  })}
                </AnimatePresence>
              </div>
            )}
          </div>
        </main>
      </div>

      {/* CREATE NEW PDF MODAL */}
      <AnimatePresence>
        {showCreateModal && (
          <div className="fixed inset-0 bg-black/40 backdrop-blur-xs flex items-center justify-center z-50">
            <motion.div 
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-white rounded-xl shadow-xl border border-slate-200 w-full max-w-xl overflow-hidden"
            >
              <div className="px-6 py-4 bg-slate-900 border-b border-slate-800 flex items-center justify-between text-white">
                <div className="flex items-center space-x-2">
                  <FileText className="w-5 h-5 text-yellow-400" />
                  <span className="font-bold">Tạo Sổ tay PDF Mới (Mô phỏng)</span>
                </div>
                <button 
                  onClick={() => setShowCreateModal(false)}
                  className="p-1 hover:bg-slate-800 rounded transition-colors text-slate-400 hover:text-white cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handleCreate} className="p-6 space-y-4">
                <div>
                  <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-2">Tên tệp (.pdf)</label>
                  <input
                    type="text"
                    required
                    placeholder="Viết tên tệp, Ví dụ: bao-cao-thi-truong.pdf"
                    value={newDocTitle}
                    onChange={(e) => setNewDocTitle(e.target.value)}
                    className="w-full px-4 py-2 border border-slate-200 rounded-lg text-sm text-slate-800 placeholder-slate-400 focus:outline-none focus:border-red-600 font-medium"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-2">Nội dung văn bản ban đầu</label>
                  <textarea
                    rows={6}
                    placeholder="Viết nội dung tài liệu của bạn vào đây. Bạn có thể sử dụng Trợ lý AI sau khi mở văn bản này..."
                    value={newDocContent}
                    onChange={(e) => setNewDocContent(e.target.value)}
                    className="w-full px-4 py-2 border border-slate-200 rounded-lg text-sm text-slate-800 placeholder-slate-400 focus:outline-none focus:border-red-600 font-medium resize-none"
                  ></textarea>
                </div>

                <div className="flex items-center justify-end space-x-3 pt-2">
                  <button
                    type="button"
                    onClick={() => setShowCreateModal(false)}
                    className="px-4 py-2 text-sm font-semibold text-slate-600 hover:bg-slate-100 transition-colors rounded-lg cursor-pointer"
                  >
                    Hủy bỏ
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2 text-sm font-bold text-white bg-red-600 hover:bg-red-700 shadow-md shadow-red-600/10 transition-colors rounded-lg cursor-pointer"
                  >
                    Tạo & Mở tài liệu
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* GHÉP & TRỘN TỆP MODAL (1) */}
      <AnimatePresence>
        {showMergeModal && (
          <div className="fixed inset-0 bg-black/45 backdrop-blur-xs flex items-center justify-center z-50">
            <motion.div 
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-white rounded-xl shadow-xl border border-slate-200 w-full max-w-xl overflow-hidden font-sans text-left"
            >
              <div className="px-6 py-4 bg-slate-900 border-b border-slate-800 flex items-center justify-between text-white">
                <div className="flex items-center space-x-2">
                  <Layers className="w-5 h-5 text-blue-400" />
                  <span className="font-bold">Ghép & Sáp nhập Tài liệu PDF 🇻🇳</span>
                </div>
                <button 
                  disabled={isMerging}
                  onClick={() => {
                    setShowMergeModal(false);
                    setSelectedDocsToMerge([]);
                    setMergedDocTitle('');
                  }}
                  className="p-1 hover:bg-slate-800 rounded transition-colors text-slate-400 hover:text-white cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="p-6 space-y-4">
                {isMerging ? (
                  <div className="py-10 text-center space-y-4">
                    <div className="w-16 h-16 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto"></div>
                    <h3 className="text-sm font-bold text-slate-800 animate-pulse">Đang thực hiện ghép và liên kết dữ liệu cấu trúc...</h3>
                    <p className="text-xs text-slate-500 max-w-sm mx-auto">
                      Hệ thống đang bóc tách, dồn cấu trúc trang và đồng bộ hóa các dấu trang, chữ ký điện tử, chú giải...
                    </p>
                    <div className="w-full max-w-md bg-slate-100 rounded-full h-2.5 mx-auto overflow-hidden">
                      <div 
                        className="bg-blue-600 h-2.5 rounded-full transition-all duration-150" 
                        style={{ width: `${mergeProgress}%` }}
                      ></div>
                    </div>
                    <span className="text-[11px] font-bold text-blue-600 bg-blue-50 px-2.5 py-0.5 rounded-full">
                      Tiến độ: {mergeProgress}%
                    </span>
                  </div>
                ) : (
                  <>
                    <p className="text-xs text-slate-500">
                      Lựa chọn từ 2 tài liệu trở lên từ thư viện của bạn dưới đây để xếp chồng các trang tài liệu theo thứ tự lựa chọn thành một tệp PDF thống nhất.
                    </p>

                    <div>
                      <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-2">Tên tệp mới sau khi ghép (.pdf)</label>
                      <input
                        type="text"
                        placeholder="Ví dụ: Ghep-tai-lieu-luu-tru.pdf"
                        value={mergedDocTitle}
                        onChange={(e) => setMergedDocTitle(e.target.value)}
                        className="w-full px-4 py-2 border border-slate-200 rounded-lg text-sm text-slate-800 placeholder-slate-400 focus:outline-none focus:border-red-600 font-semibold"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-2">Chọn các tập tin sáp nhập (Hiện có {docs.length} tệp)</label>
                      <div className="max-h-48 overflow-y-auto border border-slate-150 rounded-lg p-2 space-y-1.5 bg-slate-50">
                        {docs.map(doc => {
                          const isSelected = selectedDocsToMerge.includes(doc.id);
                          const selectedIdx = selectedDocsToMerge.indexOf(doc.id);
                          return (
                            <div 
                              key={doc.id}
                              onClick={() => {
                                if (isSelected) {
                                  setSelectedDocsToMerge(selectedDocsToMerge.filter(id => id !== doc.id));
                                } else {
                                  setSelectedDocsToMerge([...selectedDocsToMerge, doc.id]);
                                }
                              }}
                              className={`flex items-center justify-between p-2.5 rounded-lg border text-xs cursor-pointer transition-all ${
                                isSelected 
                                  ? 'bg-blue-50 border-blue-200 text-blue-900 font-bold' 
                                  : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-100'
                              }`}
                            >
                              <div className="flex items-center space-x-2.5 truncate">
                                <input 
                                  type="checkbox"
                                  checked={isSelected}
                                  onChange={() => {}} // handled by click line
                                  className="rounded text-blue-600 focus:ring-blue-500 cursor-pointer pointer-events-none shrink-0"
                                />
                                <span className="truncate max-w-[280px]">{doc.fileTitle}</span>
                              </div>
                              <div className="flex items-center space-x-2 shrink-0">
                                <span className="text-[10px] text-slate-400 font-semibold">{doc.pagesCount} Trang</span>
                                {isSelected && (
                                  <span className="bg-blue-600 text-white w-5 h-5 rounded-full flex items-center justify-center font-bold text-[10px]">
                                    {selectedIdx + 1}
                                  </span>
                                )}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>

                    <div className="flex items-center justify-between pt-2 border-t border-slate-100">
                      <span className="text-xs font-bold text-slate-500">
                        Đã chọn: <span className="text-blue-600">{selectedDocsToMerge.length} tài liệu</span>
                      </span>
                      <div className="flex items-center space-x-3">
                        <button
                          type="button"
                          onClick={() => {
                            setShowMergeModal(false);
                            setSelectedDocsToMerge([]);
                            setMergedDocTitle('');
                          }}
                          className="px-4 py-2 text-sm font-semibold text-slate-600 hover:bg-slate-100 transition-colors rounded-lg cursor-pointer"
                        >
                          Hủy bỏ
                        </button>
                        <button
                          type="button"
                          disabled={selectedDocsToMerge.length < 2 || !mergedDocTitle.trim()}
                          onClick={() => {
                            setIsMerging(true);
                            setMergeProgress(0);
                            let progressVal = 0;
                            let interval = setInterval(() => {
                              progressVal += 10;
                              setMergeProgress(progressVal);
                              if (progressVal >= 100) {
                                clearInterval(interval);
                                setTimeout(() => {
                                  // Perform actual merge callback
                                  onMergeDocs(selectedDocsToMerge, mergedDocTitle.trim());
                                  setIsMerging(false);
                                  setShowMergeModal(false);
                                  setSelectedDocsToMerge([]);
                                  setMergedDocTitle('');
                                }, 400);
                              }
                            }, 150);
                          }}
                          className={`px-5 py-2 text-sm font-bold text-white rounded-lg transition-colors flex items-center gap-1.5 ${
                            selectedDocsToMerge.length < 2 || !mergedDocTitle.trim()
                              ? 'bg-slate-300 text-slate-400 pointer-events-none'
                              : 'bg-blue-600 hover:bg-blue-700 shadow-md shadow-blue-500/10 cursor-pointer'
                          }`}
                        >
                          Tiến hành Ghép tệp
                        </button>
                      </div>
                    </div>
                  </>
                )}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* NÉN VIỆT PDF MODAL (2) */}
      <AnimatePresence>
        {showCompressModal && (
          <div className="fixed inset-0 bg-black/45 backdrop-blur-xs flex items-center justify-center z-50 animate-fade-in">
            <motion.div 
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-white rounded-xl shadow-xl border border-slate-200 w-full max-w-xl overflow-hidden font-sans text-left"
            >
              <div className="px-6 py-4 bg-slate-900 border-b border-slate-800 flex items-center justify-between text-white">
                <div className="flex items-center space-x-2">
                  <Minimize className="w-5 h-5 text-emerald-400" />
                  <span className="font-bold">Nén Giảm Dung Lượng Việt PDF 🇻🇳</span>
                </div>
                <button 
                  disabled={isCompressing}
                  onClick={() => {
                    setShowCompressModal(false);
                    setSelectedDocToCompress('');
                    setCompressLogs([]);
                  }}
                  className="p-1 hover:bg-slate-800 rounded transition-colors text-slate-400 hover:text-white cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="p-6 space-y-4">
                {isCompressing ? (
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <h3 className="text-xs font-bold text-slate-800 uppercase tracking-widest flex items-center gap-2">
                        <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping"></span>
                        Nhật ký xử lý nén lượng tử...
                      </h3>
                      <span className="text-xs font-extrabold text-emerald-600 bg-emerald-50 px-2.5 py-0.5 rounded">
                        {Math.min(100, Math.round(compressProgress))}%
                      </span>
                    </div>

                    {/* Terminal Logs for premium simulation */}
                    <div className="bg-slate-950 text-emerald-400 font-mono text-[10px] p-3 rounded-lg h-36 overflow-y-auto whitespace-pre-wrap select-text scrollbar-thin">
                      {compressLogs.map((log, i) => (
                        <div key={i} className="leading-relaxed">
                          <span className="text-slate-500 text-[9px] mr-1.5">[{new Date().toLocaleTimeString('vi-VN')}]</span>
                          {log}
                        </div>
                      ))}
                    </div>

                    <div className="w-full bg-slate-100 rounded-full h-2">
                      <div 
                        className="bg-emerald-600 h-2 rounded-full transition-all duration-150" 
                        style={{ width: `${compressProgress}%` }}
                      ></div>
                    </div>
                  </div>
                ) : (
                  <>
                    <p className="text-xs text-slate-500">
                      Sử dụng các thuật toán tối ưu phân phối phông chữ nhúng (embedded fonts) và định cỡ lại mật độ pixel của hình ảnh tĩnh trong tệp ở mức chất lượng tối đa để giảm thiểu kích thước tệp tin PDF lưu trữ.
                    </p>

                    <div>
                      <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-2">Chọn tài liệu cần tối ưu nén dung lượng</label>
                      <select
                        value={selectedDocToCompress}
                        onChange={(e) => setSelectedDocToCompress(e.target.value)}
                        className="w-full px-4 py-2 bg-white border border-slate-200 rounded-lg text-sm text-slate-800 focus:outline-none focus:border-emerald-600 font-semibold cursor-pointer"
                      >
                        <option value="">-- Click chọn tài liệu trong danh sách hàng đợi --</option>
                        {docs.map(doc => (
                          <option key={doc.id} value={doc.id}>
                            {doc.fileTitle} (Hiện tại: {doc.fileSize} • {doc.pagesCount} Trang)
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-2">Lựa chọn Cấp Độ Nén Tối Ưu</label>
                      <div className="grid grid-cols-3 gap-3">
                        {[
                          { key: 0.25, title: "Chất lượng cao", desc: "Giảm ~25% dung lượng", note: "Độ sắc nét in ấn tuyệt đối" },
                          { key: 0.50, title: "Độ nén vừa phải", desc: "Giảm ~50% dung lượng", note: "Khuyên dùng hàng ngày" },
                          { key: 0.75, title: "Nén siêu đại", desc: "Giảm ~75% dung lượng", note: "Gửi qua Email/Chat nhanh" }
                        ].map(opt => {
                          const isSel = compressionRatio === opt.key;
                          return (
                            <div
                              key={opt.key}
                              onClick={() => setCompressionRatio(opt.key)}
                              className={`p-3 rounded-lg border text-center cursor-pointer transition-all ${
                                isSel 
                                  ? 'bg-emerald-50 border-emerald-400 text-emerald-900 font-bold scale-[1.03] shadow-xs' 
                                  : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                              }`}
                            >
                              <span className="block text-[11px] font-bold uppercase tracking-wider">{opt.title}</span>
                              <span className="block text-[10px] text-emerald-600 font-black mt-1">{opt.desc}</span>
                              <span className="block text-[9px] text-slate-400 mt-1.5 leading-tight">{opt.note}</span>
                            </div>
                          );
                        })}
                      </div>
                    </div>

                    <div className="flex items-center justify-end space-x-3 pt-2 border-t border-slate-100">
                      <button
                        type="button"
                        onClick={() => {
                          setShowCompressModal(false);
                          setSelectedDocToCompress('');
                        }}
                        className="px-4 py-2 text-sm font-semibold text-slate-600 hover:bg-slate-100 transition-colors rounded-lg cursor-pointer"
                      >
                        Hủy bỏ
                      </button>
                      <button
                        type="button"
                        disabled={!selectedDocToCompress}
                        onClick={() => {
                          const docToCompress = docs.find(d => d.id === selectedDocToCompress);
                          if (!docToCompress) return;
                          setIsCompressing(true);
                          setCompressProgress(0);
                          
                          const simulatedLogs = [
                            `Khởi động bộ lập lịch nén thông minh Việt PDF thương hiệu Việt Nam...`,
                            `Quét cấu trúc cây đối tượng PDF (Tree mapping)...`,
                            `Đã tìm thấy ${docToCompress.pagesCount} phân mảnh trang cần dọn dẹp...`,
                            `Đang gỡ bỏ cấu trúc phông chữ lặp (Remove duplicate fonts)...`,
                            `Đang tối giản và rút gọn lề vector đường kẻ...`,
                            `Đang điều chỉnh độ phân giải trang tĩnh sang dạng nén phân giải 150 DPI...`,
                            `Đang đóng gói và nén lại bằng giải thuật Deflate độ nén tối ưu...`,
                            `Cập nhật thành công! Đã giải phóng bộ nhớ tập tin PDF thành công.`
                          ];

                          let logIdx = 0;
                          setCompressLogs([simulatedLogs[0]]);

                          let currentProg = 0;
                          let interval = setInterval(() => {
                            currentProg += 12.5;
                            setCompressProgress(currentProg);

                            // Add log sequentially
                            if (logIdx < simulatedLogs.length - 1) {
                              logIdx++;
                              setCompressLogs(l => [...l, simulatedLogs[logIdx]]);
                            }

                            if (currentProg >= 100) {
                              clearInterval(interval);
                              setTimeout(() => {
                                // Perform actual compress callback
                                onCompressDoc(selectedDocToCompress, compressionRatio);
                                setIsCompressing(false);
                                setShowCompressModal(false);
                                setSelectedDocToCompress('');
                              }, 400);
                            }
                          }, 180);
                        }}
                        className={`px-5 py-2 text-sm font-bold text-white rounded-lg transition-colors flex items-center gap-1.5 ${
                          !selectedDocToCompress
                            ? 'bg-slate-300 text-slate-400 pointer-events-none'
                            : 'bg-emerald-600 hover:bg-emerald-700 shadow-md shadow-emerald-500/10 cursor-pointer'
                        }`}
                      >
                        Bắt đầu Nén màng lọc
                      </button>
                    </div>
                  </>
                )}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
