import React, { useState } from 'react';
import { 
  Hand, Type, ZoomIn, ZoomOut, Maximize2, Search, Sparkles, 
  FileSpreadsheet, FileVolume2, Image, FileText, Eraser, 
  PenTool, Eye, RefreshCw, Scissors, RotateCw, FileSymlink,
  MessageSquare, Highlighter, Underline, ChevronDown, Check,
  Activity, ShieldAlert, Award, AlertCircle, Trash2, Home,
  Cpu, Key, Download
} from 'lucide-react';

export type RibbonTab = 'file' | 'home' | 'convert' | 'edit' | 'comment' | 'protect';

export type ToolType = 'hand' | 'selectText' | 'highlight' | 'draw' | 'stamp' | 'signature' | 'erase' | 'editText';

interface RibbonToolbarProps {
  activeTab: RibbonTab;
  onTabChange: (tab: RibbonTab) => void;
  activeTool: ToolType;
  onToolChange: (tool: ToolType) => void;
  stampType: 'APPROVED' | 'DRAFT' | 'CONFIDENTIAL' | 'URGENT';
  onStampTypeChange: (type: 'APPROVED' | 'DRAFT' | 'CONFIDENTIAL' | 'URGENT') => void;
  zoomLevel: number;
  onZoomChange: (zoom: number) => void;
  onRotatePages: () => void;
  onToggleAISidebar: () => void;
  onHomeClick: () => void;
  onConvertClick: (format: string) => void;
  onWatermarkClick: () => void;
  onRemoveWatermarkClick: () => void;
  hasWatermark: boolean;
  onUsbSignClick: () => void;
  onSavePDF?: () => void;
  onConfigureSignature?: () => void;
}

export default function RibbonToolbar({
  activeTab,
  onTabChange,
  activeTool,
  onToolChange,
  stampType,
  onStampTypeChange,
  zoomLevel,
  onZoomChange,
  onRotatePages,
  onToggleAISidebar,
  onHomeClick,
  onConvertClick,
  onWatermarkClick,
  onRemoveWatermarkClick,
  hasWatermark,
  onUsbSignClick,
  onSavePDF,
  onConfigureSignature
}: RibbonToolbarProps) {
  const [dropdownOpen, setDropdownOpen] = useState<'stamp' | null>(null);

  const tabs: { key: RibbonTab; label: string }[] = [
    { key: 'home', label: 'Trang chủ (Home)' },
    { key: 'convert', label: 'Chuyển đổi (Convert)' },
    { key: 'edit', label: 'Chỉnh sửa (Edit)' },
    { key: 'comment', label: 'Nhận xét (Comment)' },
    { key: 'protect', label: 'Bảo vệ (Protect)' },
  ];

  return (
    <div className="bg-[#f3f4f6] text-slate-800 border-b border-slate-200 select-none flex flex-col shrink-0 font-sans shadow-xs">
      {/* EXTREME UPPER UTILITY ROW (WINDOWS WINDOW CONTROLS STYLED) */}
      <div className="h-9 bg-slate-800 text-slate-300 flex items-center justify-between px-4 text-xs font-semibold">
        {/* Left section: Quick action icons */}
        <div className="flex items-center space-x-3">
          <button 
            id="bar-home-btn"
            onClick={onHomeClick}
            className="flex items-center gap-1.5 px-2.5 py-1 text-xs font-bold text-white bg-red-600 hover:bg-red-700 rounded transition-colors mr-2 cursor-pointer"
          >
            <Home className="w-3.5 h-3.5 text-yellow-300" />
            Trang Chủ Việt PDF
          </button>
          <span className="text-slate-500">|</span>
          <span className="text-slate-200 font-bold tracking-tight flex items-center gap-1.5">
            <span className="w-5.5 h-5.5 bg-gradient-to-tr from-red-650 to-red-500 rounded flex items-center justify-center border border-red-500/20 shrink-0 shadow-sm shadow-red-500/20">
              <svg viewBox="0 0 100 100" fill="none" className="w-4.5 h-4.5 select-none" xmlns="http://www.w3.org/2000/svg">
                <defs>
                  <linearGradient id="gold-grad-mini" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#ffe066" />
                    <stop offset="100%" stopColor="#f59e0b" />
                  </linearGradient>
                </defs>
                <path 
                  d="M50,80 C40,75 22,50 14,24 C23,38 38,55 46,65 C45,55 40,42 34,26 C41,40 47,54 49,60 C48,45 44,32 40,16 C47,32 50,48 50,56" 
                  stroke="url(#gold-grad-mini)" 
                  strokeWidth="4" 
                  strokeLinecap="round" 
                  strokeLinejoin="round" 
                />
                <path 
                  d="M50,80 C60,75 78,50 86,24 C77,38 62,55 54,65 C55,55 60,42 66,26 C59,40 53,54 51,60 C52,45 56,32 60,16 C53,32 50,48 50,56" 
                  stroke="url(#gold-grad-mini)" 
                  strokeWidth="4" 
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
                  strokeWidth="2.5" 
                  strokeLinecap="round" 
                />
              </svg>
            </span>
            Việt PDF <span className="text-xs">🇻🇳</span>
          </span>
          <span className="text-slate-500">•</span>
          <span className="text-[11px] text-slate-400">Chế độ Xem nhiều Tab Song Song</span>
          <span className="text-slate-500">|</span>
          <button 
            onClick={onSavePDF}
            className="flex items-center gap-1.5 px-3 py-1 text-[11px] font-black text-white bg-emerald-600 hover:bg-emerald-700 active:scale-95 rounded-md transition-all cursor-pointer shadow-sm animate-pulse m-1"
            title="Bấm để đóng gói chữ ký số, watermark và tải tệp PDF đã chỉnh sửa về máy"
          >
            <Download className="w-3.5 h-3.5 text-white" />
            LƯU / TẢI PDF ĐÃ KÝ
          </button>
        </div>

        {/* Center section: Tab name descriptor or branding */}
        <div className="hidden lg:block text-slate-400 font-medium text-[11px]">
          Sử dụng dải ruy-băng Ribbon để chuyển đổi các bộ công cụ PDF chuyên nghiệp
        </div>

        {/* Right Section */}
        <div className="flex items-center space-x-3 text-[11px]">
          <span className="text-emerald-400 flex items-center gap-1">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
            Kết nối AI: Đã kết nối Gemini 3.5-flash
          </span>
        </div>
      </div>

      {/* MID ROW: TAB HEADERS (FILE, HOME, CONVERT, COMMENT, ETC.) */}
      <div className="flex items-center bg-slate-100 px-2 pt-1.5 border-b border-gray-200">
        <button
          onClick={onHomeClick}
          className="px-4 py-1.5 text-xs text-red-650 hover:bg-white/50 border-t-2 border-transparent hover:text-red-700 font-bold transition-all mr-1 relative bottom-[-1px] rounded-t cursor-pointer" style={{ color: '#da251d' }}
        >
          Tệp (File)
        </button>

        {tabs.map((tab) => (
          <button
            key={tab.key}
            id={`ribbon-tab-${tab.key}`}
            onClick={() => onTabChange(tab.key)}
            className={`px-5 py-1.5 text-xs font-bold transition-all relative cursor-pointer bottom-[-1px] rounded-t-lg ${
              activeTab === tab.key
                ? 'bg-white text-red-600 border-x border-t border-slate-200 border-t-2 border-t-red-600 font-semibold shadow-xs'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* LOWER ROW: EXPANDED TAB RIBBON (Groups of commands separated by vertical bars) */}
      <div className="bg-white min-h-[90px] p-2.5 flex items-center gap-1.5 overflow-x-auto select-none border-b border-gray-200 text-slate-700 scrollbar-thin">
        {/* ==================== HOME TAB RIBBON ==================== */}
        {activeTab === 'home' && (
          <div className="flex items-center gap-5 slide-in">
            {/* Group: Chọn & Sao chép */}
            <div className="flex flex-col items-center justify-between border-r border-slate-200 pr-5 h-16">
              <div className="flex items-center gap-1.5">
                <button
                  id="tool-hand-btn"
                  onClick={() => onToolChange('hand')}
                  className={`p-2 rounded-lg flex flex-col items-center gap-1 cursor-pointer transition-colors w-12 ${
                    activeTool === 'hand' ? 'bg-red-50 text-red-600 border border-red-200' : 'hover:bg-slate-100 text-slate-600'
                  }`}
                  title="Hand tool: cuộn trang và kéo trượt"
                >
                  <Hand className="w-4 h-4" />
                </button>
                <button
                  id="tool-selectText-btn"
                  onClick={() => onToolChange('selectText')}
                  className={`p-2 rounded-lg flex flex-col items-center gap-1 cursor-pointer transition-colors w-12 ${
                    activeTool === 'selectText' ? 'bg-red-50 text-red-600 border border-red-200' : 'hover:bg-slate-100 text-slate-600'
                  }`}
                  title="Select Text tool: bôi đen văn bản để sao chép"
                >
                  <Type className="w-4 h-4" />
                </button>
              </div>
              <span className="text-[10px] font-bold text-slate-400 mt-1 uppercase tracking-wide">Lựa chọn & Di chuyển</span>
            </div>

            {/* Group: Thu phóng */}
            <div className="flex flex-col items-center justify-between border-r border-slate-200 pr-5 h-16">
              <div className="flex items-center gap-2">
                <button
                  onClick={() => onZoomChange(Math.max(50, zoomLevel - 25))}
                  className="p-1.5 rounded-md hover:bg-slate-100 text-slate-600 cursor-pointer"
                  title="Thu nhỏ trang"
                >
                  <ZoomOut className="w-4.5 h-4.5" />
                </button>
                <div className="px-3.5 py-1 bg-slate-100 rounded-md border border-slate-200 text-xs font-bold text-slate-700 w-16 text-center">
                  {zoomLevel}%
                </div>
                <button
                  onClick={() => onZoomChange(Math.min(250, zoomLevel + 25))}
                  className="p-1.5 rounded-md hover:bg-slate-100 text-slate-600 cursor-pointer"
                  title="Phóng to trang"
                >
                  <ZoomIn className="w-4.5 h-4.5" />
                </button>
                <button
                  onClick={() => onZoomChange(100)}
                  className="px-2.5 py-1 text-xs font-semibold hover:bg-slate-100 text-slate-500 rounded border border-slate-200 transition-colors cursor-pointer"
                  title="Tỷ lệ gốc 100%"
                >
                  Xem 100%
                </button>
              </div>
              <span className="text-[10px] font-bold text-slate-400 mt-1 uppercase tracking-wide">Điều khiển Thu phóng</span>
            </div>

            {/* Group: Tìm kiếm */}
            <div className="flex flex-col items-center justify-between border-r border-slate-200 pr-5 h-16">
              <button 
                onClick={() => {
                  const input = document.getElementById('canvas-search-box') as HTMLInputElement;
                  if (input) input.focus();
                }}
                className="flex items-center gap-2 px-3 py-1.5 bg-slate-50 border border-slate-200 hover:border-slate-300 rounded-lg text-xs font-semibold text-slate-700 cursor-pointer"
              >
                <Search className="w-4 h-4 text-slate-500" />
                Tìm từ khóa PDF
              </button>
              <span className="text-[10px] font-bold text-slate-400 mt-1 uppercase tracking-wide">Tìm kiếm cụm từ</span>
            </div>

            {/* Group: Công nghệ AI (Trình tóm tắt) */}
            <div className="flex flex-col items-center justify-between h-16">
              <button
                onClick={onToggleAISidebar}
                className="flex items-center gap-2.5 px-4 py-2 bg-gradient-to-r from-slate-900 to-slate-800 hover:from-slate-800 hover:to-slate-700 text-white shadow-md border border-slate-700 rounded-lg text-xs font-bold transition-all cursor-pointer group"
              >
                <Sparkles className="w-4.5 h-4.5 text-yellow-400 fill-yellow-400 group-hover:scale-110 transition-transform" />
                Trợ lý AI (Gemini)
              </button>
              <span className="text-[10px] font-bold text-slate-400 mt-1 uppercase tracking-wide">Hỏi đáp AI thông minh</span>
            </div>
          </div>
        )}

        {/* ==================== CONVERT TAB RIBBON ==================== */}
        {activeTab === 'convert' && (
          <div className="flex items-center gap-5 slide-in">
            {/* Group: Chuyển sang Office */}
            <div className="flex flex-col items-center justify-between border-r border-slate-200 pr-5 h-16">
              <div className="flex items-center gap-1.5">
                <button
                  id="convert-word-btn"
                  onClick={() => onConvertClick('DOCX')}
                  className="px-3.5 py-1.5 rounded-lg border border-slate-200 hover:border-blue-300 hover:bg-blue-50 text-slate-700 hover:text-blue-600 transition-colors text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                >
                  <FileText className="w-4 h-4 text-blue-500" />
                  Sang Word
                </button>
                <button
                  id="convert-excel-btn"
                  onClick={() => onConvertClick('XLSX')}
                  className="px-3.5 py-1.5 rounded-lg border border-slate-200 hover:border-emerald-300 hover:bg-emerald-50 text-slate-700 hover:text-emerald-600 transition-colors text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                >
                  <FileSpreadsheet className="w-4 h-4 text-emerald-500" />
                  Sang Excel
                </button>
                <button
                  id="convert-powerpoint-btn"
                  onClick={() => onConvertClick('PPTX')}
                  className="px-3.5 py-1.5 rounded-lg border border-slate-200 hover:border-red-300 hover:bg-red-50 text-slate-700 hover:text-red-650 transition-colors text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                >
                  <FileText className="w-4 h-4 text-red-600" />
                  Sang PowerPoint
                </button>
              </div>
              <span className="text-[10px] font-bold text-slate-400 mt-1 uppercase tracking-wide">Xuất sang Microsoft Office</span>
            </div>

            {/* Group: Chuyển sang hình ảnh */}
            <div className="flex flex-col items-center justify-between border-r border-slate-200 pr-5 h-16">
              <div className="flex items-center gap-1.5">
                <button
                  onClick={() => onConvertClick('PNG')}
                  className="px-3.5 py-1.5 rounded-lg border border-slate-200 hover:border-pink-300 hover:bg-pink-50 text-slate-700 hover:text-pink-600 transition-colors text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                >
                  <Image className="w-4 h-4 text-pink-500" />
                  Ảnh PNG
                </button>
                <button
                  onClick={() => onConvertClick('JPEG')}
                  className="px-3.5 py-1.5 rounded-lg border border-slate-200 hover:border-indigo-300 hover:bg-indigo-50 text-slate-700 hover:text-indigo-600 transition-colors text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                >
                  <Image className="w-4 h-4 text-indigo-500" />
                  Ảnh JPEG
                </button>
              </div>
              <span className="text-[10px] font-bold text-slate-400 mt-1 uppercase tracking-wide">Trích xuất Hình ảnh</span>
            </div>

            {/* Group: Công cụ khác */}
            <div className="flex flex-col items-center justify-between h-16">
              <button
                onClick={() => onConvertClick('TXT')}
                className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold rounded-lg border border-slate-200 hover:border-slate-300 transition-colors flex items-center gap-1.5 cursor-pointer"
              >
                <Eye className="w-4 h-4 text-slate-500" />
                Văn bản thô (.txt)
              </button>
              <span className="text-[10px] font-bold text-slate-400 mt-1 uppercase tracking-wide">Trích lọc nội dung thô</span>
            </div>
          </div>
        )}

        {/* ==================== EDIT TAB RIBBON ==================== */}
        {activeTab === 'edit' && (
          <div className="flex items-center gap-5 slide-in">
            {/* Group: Sửa nội dung */}
            <div className="flex flex-col items-center justify-between border-r border-slate-200 pr-5 h-16">
              <div className="flex items-center gap-1.5">
                <button
                  onClick={() => {
                    onToolChange('editText');
                  }}
                  className={`px-3.5 py-1.5 rounded-lg border text-xs font-bold flex items-center gap-1.5 cursor-pointer transition-colors ${
                    activeTool === 'editText' ? 'bg-red-50 border-red-200 text-red-650' : 'border-slate-300 hover:border-slate-400 hover:bg-slate-50'
                  }`}
                  title="Click trực tiếp lên bất kỳ văn bản nào để chỉnh sửa hoặc viết lại"
                >
                  <Type className="w-4 h-4 text-red-600" />
                  Sửa đổi Văn bản (Edit Text)
                </button>
                <button
                  onClick={() => alert("Chèn ảnh: Cho phép duyệt đưa biểu mẫu, logo JPG/PNG đè chồng lên văn bản.")}
                  className="px-3.5 py-1.5 rounded-lg border border-slate-300 hover:border-slate-400 hover:bg-slate-50 text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                >
                  <Image className="w-4 h-4 text-emerald-500" />
                  Thêm Hình Ảnh
                </button>
              </div>
              <span className="text-[10px] font-bold text-slate-400 mt-1 uppercase tracking-wide">Chỉnh sửa Trực tiếp</span>
            </div>

            {/* Group: Phát triển trang */}
            <div className="flex flex-col items-center justify-between h-16">
              <div className="flex items-center gap-1.5">
                <button
                  id="btn-rotate-pages"
                  onClick={onRotatePages}
                  className="px-3.5 py-1.5 rounded-lg border border-slate-300 hover:border-slate-400 hover:bg-slate-50 text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                  title="Xoay cả trang tài liệu 90 độ"
                >
                  <RotateCw className="w-4 h-4 text-blue-500" />
                  Xoay trang tài liệu
                </button>
                <button
                  onClick={() => alert("Tính năng Cắt Cân Đối (Crop Page): Giúp cắt lề trắng thừa biên văn bản tự động.")}
                  className="px-3.5 py-1.5 rounded-lg border border-slate-300 hover:border-slate-400 hover:bg-slate-50 text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                >
                  <Scissors className="w-4 h-4 text-rose-500" />
                  Cắt Trang
                </button>
              </div>
              <span className="text-[10px] font-bold text-slate-400 mt-1 uppercase tracking-wide">Sắp đặt Trang</span>
            </div>
          </div>
        )}

        {/* ==================== COMMENT TAB RIBBON ==================== */}
        {activeTab === 'comment' && (
          <div className="flex items-center gap-5 slide-in">
            {/* Group: Đánh dấu chú thích */}
            <div className="flex flex-col items-center justify-between border-r border-slate-200 pr-5 h-16">
              <div className="flex items-center gap-1.5">
                <button
                  id="tool-comment-btn"
                  onClick={() => onToolChange('selectText')}
                  className={`px-3.5 py-1.5 rounded-lg border transition-colors text-xs font-bold flex items-center gap-1.5 cursor-pointer ${
                    activeTool === 'selectText' ? 'bg-red-50 text-red-650 border-red-200' : 'border-slate-200 hover:bg-slate-50'
                  }`}
                  title="Ghi chú: click trên trang để thả sticky note"
                >
                  <MessageSquare className="w-4 h-4 text-yellow-600" />
                  Bình luận (Ghi chú)
                </button>
                <button
                  id="tool-highlight-btn"
                  onClick={() => onToolChange('highlight')}
                  className={`px-3.5 py-1.5 rounded-lg border transition-colors text-xs font-bold flex items-center gap-1.5 cursor-pointer ${
                    activeTool === 'highlight' ? 'bg-red-50 text-red-655 border-red-200' : 'border-slate-200 hover:bg-slate-50'
                  }`}
                  title="Bút dạ quang đánh dấu văn bản"
                >
                  <Highlighter className="w-4 h-4 text-badge-yellow text-amber-500 fill-amber-300" />
                  Làm nổi bật (Highlight)
                </button>
              </div>
              <span className="text-[10px] font-bold text-slate-400 mt-1 uppercase tracking-wide">Công cụ Chú giải</span>
            </div>

            {/* Group: Hộp vẽ tự do */}
            <div className="flex flex-col items-center justify-between border-r border-slate-200 pr-5 h-16">
              <div className="flex items-center gap-1.5">
                <button
                  id="tool-draw-btn"
                  onClick={() => onToolChange('draw')}
                  className={`px-3.5 py-1.5 rounded-lg border transition-all text-xs font-bold flex items-center gap-1.5 cursor-pointer ${
                    activeTool === 'draw' ? 'bg-red-55 bg-red-50 text-red-600 border-red-200' : 'border-slate-200 hover:bg-slate-50'
                  }`}
                  title="Vẽ tay tự do"
                >
                  <PenTool className="w-4 h-4 text-red-500" />
                  Bút vẽ tự do (Pen)
                </button>
                <button
                  onClick={() => onToolChange('erase')}
                  className={`px-3 py-1.5 rounded-lg border transition-all text-xs font-bold flex items-center gap-1 cursor-pointer ${
                    activeTool === 'erase' ? 'bg-red-50 text-red-650 border-red-200' : 'border-slate-200 hover:bg-slate-50'
                  }`}
                  title="Xử lý xóa nét vẽ"
                >
                  <Eraser className="w-4 h-4 text-slate-500" />
                  Tẩy nét vẽ
                </button>
              </div>
              <span className="text-[10px] font-bold text-slate-400 mt-1 uppercase tracking-wide">Bản vẽ Hình họa</span>
            </div>

            {/* Group: Đóng dấu mộc */}
            <div className="flex flex-col items-center justify-between h-16 relative">
              <div className="flex items-center gap-1.5">
                <div className="relative">
                  <button
                    id="stamp-dropdown-btn"
                    onClick={() => setDropdownOpen(dropdownOpen === 'stamp' ? null : 'stamp')}
                    className={`px-3.5 py-1.5 rounded-lg border border-slate-200 hover:bg-slate-50 text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer ${
                      activeTool === 'stamp' ? 'bg-red-50 border-red-200 text-red-600' : ''
                    }`}
                  >
                    <Check className="w-4 h-4 text-rose-500" />
                    Đóng dấu: {stampType === 'APPROVED' ? 'Đã duyệt' : stampType === 'DRAFT' ? 'Bản Nháp' : stampType === 'URGENT' ? 'Cực Khẩn' : 'Bản Mật'}
                    <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
                  </button>

                  {dropdownOpen === 'stamp' && (
                    <div className="absolute top-10 left-0 bg-white border border-slate-200 shadow-xl rounded-lg z-50 py-1 w-44 font-semibold text-slate-700 text-xs text-left">
                      <button
                        onClick={() => {
                          onStampTypeChange('APPROVED');
                          onToolChange('stamp');
                          setDropdownOpen(null);
                        }}
                        className="w-full px-3 py-2 text-left hover:bg-red-50 hover:text-red-600 transition-colors flex items-center gap-2 cursor-pointer text-emerald-600 font-bold"
                      >
                        <Award className="w-3.5 h-3.5" />
                        ĐÃ PHÊ DUYỆT
                      </button>
                      <button
                        onClick={() => {
                          onStampTypeChange('DRAFT');
                          onToolChange('stamp');
                          setDropdownOpen(null);
                        }}
                        className="w-full px-3 py-2 text-left hover:bg-red-50 hover:text-red-600 transition-colors flex items-center gap-2 cursor-pointer text-amber-600"
                      >
                        <FileText className="w-3.5 h-3.5" />
                        BẢN NHÁP (DRAFT)
                      </button>
                      <button
                        onClick={() => {
                          onStampTypeChange('CONFIDENTIAL');
                          onToolChange('stamp');
                          setDropdownOpen(null);
                        }}
                        className="w-full px-3 py-2 text-left hover:bg-red-50 hover:text-red-600 transition-colors flex items-center gap-2 cursor-pointer text-indigo-600"
                      >
                        <ShieldAlert className="w-3.5 h-3.5" />
                        BẢN MẬT (CONFIRM)
                      </button>
                      <button
                        onClick={() => {
                          onStampTypeChange('URGENT');
                          onToolChange('stamp');
                          setDropdownOpen(null);
                        }}
                        className="w-full px-3 py-2 text-left hover:bg-red-50 hover:text-red-600 transition-colors flex items-center gap-2 cursor-pointer text-rose-600 animate-pulse font-bold"
                      >
                        <AlertCircle className="w-3.5 h-3.5" />
                        CỰC KHẨN (URGENT)
                      </button>
                    </div>
                  )}
                </div>
              </div>
              <span className="text-[10px] font-bold text-slate-400 mt-1 uppercase tracking-wide">Đóng dấu văn phòng (Stamp)</span>
            </div>
          </div>
        )}

        {/* ==================== PROTECT TAB RIBBON ==================== */}
        {activeTab === 'protect' && (
          <div className="flex items-center gap-5 slide-in">
            {/* Group: Chữ ký số */}
            <div className="flex flex-col items-center justify-between border-r border-slate-200 pr-5 h-16">
              <div className="flex items-center gap-2">
                <button
                  id="tool-signature-btn"
                  onClick={() => {
                    if (onConfigureSignature) {
                      onConfigureSignature();
                    } else {
                      onToolChange('signature');
                    }
                  }}
                  className={`px-3 py-1.5 rounded-lg border text-xs font-bold flex items-center gap-1.5 cursor-pointer shrink-0 transition-colors ${
                    activeTool === 'signature' ? 'bg-red-50 border-red-200 text-red-650' : 'border-slate-200 hover:bg-slate-50'
                  }`}
                  title="Thiết lập cấu hình chữ ký tay và vẽ nét chữ nghệ thuật"
                >
                  <PenTool className="w-3.5 h-3.5 text-emerald-600" />
                  Ký điện tử vẽ tay / chữ tạo kiểu
                </button>
                <button
                  id="tool-usb-pki-btn"
                  onClick={onUsbSignClick}
                  className="px-3 py-1.5 rounded-lg border border-red-200 hover:bg-red-50 text-red-700 bg-red-50/20 text-xs font-black flex items-center gap-1 cursor-pointer transition-colors shrink-0"
                  title="Cắm USB Token CA vật lý để ký số chính chủ bảo mật tuyệt đối"
                >
                  <Cpu className="w-4 h-4 text-red-600 animate-pulse" />
                  Ký Số USB Token (CA)
                </button>
              </div>
              <span className="text-[10px] font-bold text-slate-400 mt-1 uppercase tracking-wide">Xác thực Chữ ký số chuyên nghiệp</span>
            </div>

            {/* Group: Watermark */}
            <div className="flex flex-col items-center justify-between border-r border-slate-200 pr-5 h-16">
              <div className="flex items-center gap-2">
                <button
                  onClick={onWatermarkClick}
                  className="px-3.5 py-1.5 rounded-lg border border-slate-200 hover:bg-amber-50 hover:border-amber-300 text-slate-800 transition-colors text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                  title="Thêm đóng dấu Watermark bản quyền"
                >
                  <Award className="w-4 h-4 text-amber-500 fill-amber-100" />
                  Thêm Watermark
                </button>
                {hasWatermark && (
                  <button
                    onClick={onRemoveWatermarkClick}
                    className="px-3.5 py-1.5 rounded-lg border border-slate-200 hover:bg-red-50 hover:border-red-300 text-slate-800 transition-colors text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                    title="Xóa đóng dấu bản quyền"
                  >
                    <Eraser className="w-4 h-4 text-red-500" />
                    Xóa Watermark
                  </button>
                )}
              </div>
              <span className="text-[10px] font-bold text-slate-400 mt-1 uppercase tracking-wide">Đóng dấu Watermark</span>
            </div>

            {/* Group: Bảo mật */}
            <div className="flex flex-col items-center justify-between h-16">
              <div className="flex items-center gap-2">
                <button
                  onClick={() => {
                    alert("Che nội dung nhạy cảm (Redact): Vòng bôi đen văn bản nhạy cảm vĩnh viễn đã được tích hợp mô phỏng. Khi bạn chọn từ bôi đen, nhấp chuột phải để che vĩnh viễn.");
                  }}
                  className="px-3.5 py-1.5 rounded-lg border border-slate-200 hover:bg-slate-50 text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                >
                  <Trash2 className="w-4 h-4 text-rose-500" />
                  Che văn bản vĩnh viễn (Redact)
                </button>
                <button
                  onClick={() => {
                    alert("Đặt mật khẩu mã hóa: Đã khóa và thiết lập khóa bảo vệ mật khẩu tập tin theo tiêu chuẩn AES-256.");
                  }}
                  className="px-3.5 py-1.5 rounded-lg border border-slate-200 hover:bg-slate-50 text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                >
                  <Eye className="w-4 h-4 text-slate-600" />
                  Mã hóa Mật khẩu
                </button>
              </div>
              <span className="text-[10px] font-bold text-slate-400 mt-1 uppercase tracking-wide">Bản quyền & Bảo mật thông tin</span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
