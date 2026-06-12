import React, { useRef, useState, useEffect } from 'react';
import { X, Edit2, Check, RefreshCw, PenTool, Type, Sparkles } from 'lucide-react';
import { motion } from 'motion/react';

interface SignatureConfigModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (config: {
    name: string;
    info: string;
    type: 'draw' | 'type';
    drawnDataUrl: string;
    fontStyle: string;
    color: string;
  }) => void;
  initialName?: string;
  initialInfo?: string;
  initialColor?: string;
  initialFontStyle?: string;
}

export default function SignatureConfigModal({
  isOpen,
  onClose,
  onSave,
  initialName = 'Nguyễn Quốc Quyết',
  initialInfo = 'Chức vụ: CEO / Email: vanqn95@gmail.com',
  initialColor = '#1d4ed8',
  initialFontStyle = 'font-signature-elegant'
}: SignatureConfigModalProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [activeTab, setActiveTab] = useState<'draw' | 'type'>('type');
  const [name, setName] = useState(initialName);
  const [info, setInfo] = useState(initialInfo);
  const [color, setColor] = useState(initialColor);
  const [fontStyle, setFontStyle] = useState(initialFontStyle);
  const [isDrawing, setIsDrawing] = useState(false);
  const [hasDrawn, setHasDrawn] = useState(false);

  // Initialize canvas size and default settings
  useEffect(() => {
    if (activeTab === 'draw' && isOpen) {
      setTimeout(() => {
        const canvas = canvasRef.current;
        if (canvas) {
          const ctx = canvas.getContext('2d');
          if (ctx) {
            // Clear canvas & fill with transparent background
            ctx.clearRect(0, 0, canvas.width, canvas.height);
            ctx.lineCap = 'round';
            ctx.lineJoin = 'round';
            ctx.lineWidth = 3.5;
            ctx.strokeStyle = color;
          }
        }
      }, 100);
    }
  }, [activeTab, isOpen]);

  // Adjust stroke color if user changes color selection
  useEffect(() => {
    if (canvasRef.current) {
      const ctx = canvasRef.current.getContext('2d');
      if (ctx) {
        ctx.strokeStyle = color;
      }
    }
  }, [color]);

  const getCoordinates = (e: any) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();
    const clientX = e.touches ? e.touches[0].clientX : e.clientX;
    const clientY = e.touches ? e.touches[0].clientY : e.clientY;
    
    // Scale for canvas resolution vs display size
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    
    return {
      x: (clientX - rect.left) * scaleX,
      y: (clientY - rect.top) * scaleY
    };
  };

  const startDrawing = (e: any) => {
    e.preventDefault();
    const coords = getCoordinates(e);
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    
    ctx.beginPath();
    ctx.moveTo(coords.x, coords.y);
    setIsDrawing(true);
    setHasDrawn(true);
  };

  const draw = (e: any) => {
    if (!isDrawing) return;
    e.preventDefault();
    const coords = getCoordinates(e);
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    
    ctx.lineTo(coords.x, coords.y);
    ctx.stroke();
  };

  const stopDrawing = () => {
    setIsDrawing(false);
  };

  const clearCanvas = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    setHasDrawn(false);
  };

  const handleApply = () => {
    let drawnDataUrl = '';
    
    if (activeTab === 'draw') {
      const canvas = canvasRef.current;
      if (canvas && hasDrawn) {
        // Grab the drawn data URL
        drawnDataUrl = canvas.toDataURL('image/png');
      } else if (activeTab === 'draw' && !hasDrawn) {
        alert("Vui lòng vẽ chữ ký của bạn lên khung vẽ trước khi áp dụng!");
        return;
      }
    }

    onSave({
      name,
      info,
      type: activeTab,
      drawnDataUrl,
      fontStyle,
      color
    });
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-3xs flex items-center justify-center z-50 p-4 font-sans animate-fade-in">
      <motion.div
        initial={{ scale: 0.95, opacity: 0, y: 15 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        className="bg-white border border-slate-200 rounded-2xl max-w-2xl w-full shadow-2xl overflow-hidden flex flex-col h-[530px]"
      >
        {/* Header */}
        <div className="px-6 py-4 bg-slate-900 border-b border-slate-800 flex items-center justify-between text-white shrink-0">
          <div className="flex items-center space-x-3">
            <div className="w-8 h-8 rounded-lg bg-emerald-500/10 text-emerald-400 flex items-center justify-center border border-emerald-500/20">
              <PenTool className="w-4 h-4 text-emerald-400" />
            </div>
            <div>
              <h3 className="text-sm font-black text-slate-100 uppercase tracking-wider flex items-center gap-1.5">
                Thiết Kế Chữ Ký Điện Tử <Sparkles className="w-3.5 h-3.5 text-yellow-400 fill-yellow-400" />
              </h3>
              <p className="text-[10px] text-slate-400 font-bold">Vẽ tay chữ ký của riêng bạn hoặc tự động khởi tạo kiểu chữ đẹp</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 hover:bg-slate-800 rounded-lg transition-colors text-slate-400 hover:text-white cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Modal Panels and controls */}
        <div className="flex-1 overflow-y-auto p-5 space-y-4 bg-slate-50 flex flex-col justify-between">
          
          {/* Main Info Blocks with inputs */}
          <div className="space-y-3 shrink-0">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div>
                <label className="text-[10px] font-black text-slate-500 uppercase tracking-wider block mb-1">Họ và tên người ký</label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Ví dụ: Nguyễn Quốc Quyết"
                  className="w-full px-3 py-1.5 border border-slate-250 rounded-lg text-xs font-bold text-slate-800 bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-600"
                />
              </div>
              <div>
                <label className="text-[10px] font-black text-slate-500 uppercase tracking-wider block mb-1">Chức danh / Email kèm chữ ký</label>
                <input
                  type="text"
                  value={info}
                  onChange={(e) => setInfo(e.target.value)}
                  placeholder="Ví dụ: CEO / vanqn95@gmail.com"
                  className="w-full px-3 py-1.5 border border-slate-250 rounded-lg text-xs font-semibold text-slate-600 bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-600"
                />
              </div>
            </div>

            {/* Selector parameters (Ink Color, Mode Tab selector) */}
            <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-200">
              {/* Type selector */}
              <div className="flex bg-slate-200/60 p-1 rounded-lg">
                <button
                  type="button"
                  onClick={() => setActiveTab('type')}
                  className={`px-3 py-1 rounded-md text-xs font-bold flex items-center gap-1 cursor-pointer transition-all ${
                    activeTab === 'type' ? 'bg-white text-slate-800 shadow-3xs' : 'text-slate-500 hover:text-slate-700'
                  }`}
                >
                  <Type className="w-3.5 h-3.5" />
                  Gõ Tạo Chữ Ký Kiểu
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('draw')}
                  className={`px-3 py-1 rounded-md text-xs font-bold flex items-center gap-1 cursor-pointer transition-all ${
                    activeTab === 'draw' ? 'bg-white text-slate-800 shadow-3xs' : 'text-slate-500 hover:text-slate-700'
                  }`}
                >
                  <Edit2 className="w-3.5 h-3.5" />
                  Vẽ Chữ Ký Tay
                </button>
              </div>

              {/* Ink color selector */}
              <div className="flex items-center space-x-3 bg-white px-3 py-1 border border-slate-200 rounded-lg">
                <span className="text-[10px] font-black text-slate-400 uppercase tracking-wider">Mực:</span>
                <div className="flex items-center space-x-2">
                  {[
                    { code: '#1d4ed8', label: 'Xanh Blue mực bút bi' },
                    { code: '#000000', label: 'Đen bút ký' },
                    { code: '#dc2626', label: 'Đỏ mộc mạc' }
                  ].map((c) => (
                    <button
                      key={c.code}
                      type="button"
                      onClick={() => setColor(c.code)}
                      className={`w-5 h-5 rounded-full border cursor-pointer relative flex items-center justify-center transition-all ${
                        color === c.code ? 'scale-110 ring-2 ring-slate-400/20' : 'opacity-70 border-slate-250'
                      }`}
                      style={{ backgroundColor: c.code }}
                      title={c.label}
                    >
                      {color === c.code && (
                        <Check className="w-3 h-3 text-white" strokeWidth={3} />
                      )}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Canvas or Font Customizer Content Area */}
          <div className="flex-1 bg-white border border-slate-200 rounded-xl overflow-hidden relative flex flex-col justify-center select-none shadow-inner min-h-[190px]">
            {activeTab === 'draw' ? (
              <>
                {/* Custom Hand-Drawing Canvas Workspace */}
                <span className="absolute top-2 left-3 text-[9px] font-black uppercase text-slate-400 tracking-wider pointer-events-none">
                  Vùng vẽ chữ ký (Rê giữ chuột trái hoặc vuốt màn hình để viết tay)
                </span>
                
                <canvas
                  ref={canvasRef}
                  width={600}
                  height={190}
                  className="w-full h-full cursor-crosshair shrink-0 active:scale-[0.998] transition-transform bg-white"
                  onMouseDown={startDrawing}
                  onMouseMove={draw}
                  onMouseUp={stopDrawing}
                  onMouseLeave={stopDrawing}
                  onTouchStart={startDrawing}
                  onTouchMove={draw}
                  onTouchEnd={stopDrawing}
                />

                <button
                  type="button"
                  onClick={clearCanvas}
                  className="absolute bottom-2.5 right-2.5 flex items-center gap-1 px-2.5 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-600 rounded-lg text-[10px] font-black tracking-wider uppercase cursor-pointer border border-slate-200 shadow-3xs transition-all hover:text-red-600"
                  title="Xoá toàn bộ nét vẽ"
                >
                  <RefreshCw className="w-3 h-3" />
                  Xóa nét vẽ
                </button>
              </>
            ) : (
              /* Font customization area */
              <div className="p-4 grid grid-cols-2 gap-3 h-full overflow-y-auto">
                {[
                  { key: 'font-signature', label: 'Dancing Script Cursive', css: '"Dancing Script", cursive' },
                  { key: 'font-signature-elegant', label: 'Elegant Calligraphy', css: '"Alex Brush", cursive' },
                  { key: 'font-signature-playful', label: 'Modern Casual Script', css: '"Pacifico", cursive' },
                  { key: 'font-signature-classic', label: 'Classic Handwriting', css: '"Great Vibes", cursive' },
                  { key: 'font-signature-fancy', label: 'Fancy Feather Quill', css: '"Pinyon Script", cursive' },
                ].map((font) => (
                  <button
                    key={font.key}
                    type="button"
                    onClick={() => setFontStyle(font.key)}
                    className={`p-3 border rounded-xl flex flex-col justify-between text-left h-20 transition-all cursor-pointer relative ${
                      fontStyle === font.key 
                        ? 'border-emerald-500 bg-emerald-50/20 ring-2 ring-emerald-500/10 shadow-sm' 
                        : 'border-slate-200 hover:border-slate-350 hover:bg-slate-50'
                    }`}
                  >
                    <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest leading-none">{font.label}</span>
                    <p 
                      className="text-lg font-bold truncate leading-none pt-2.5 pb-1 select-none"
                      style={{ color, fontFamily: font.css }}
                    >
                      {name || 'Nguyễn Quốc Quyết'}
                    </p>
                    
                    {fontStyle === font.key && (
                      <span className="absolute top-2 right-2 w-4 h-4 bg-emerald-500 text-white rounded-full flex items-center justify-center text-[10px]">✓</span>
                    )}
                  </button>
                ))}
              </div>
            )}
          </div>

          <p className="text-[10px] text-slate-400 italic text-center shrink-0">
            {activeTab === 'draw' 
              ? 'Xác nhận tạo chữ ký tay nét bút. Công nghệ chữ ký ảnh bảo lãnh mã hóa ISO.'
              : 'Chọn kiểu chữ thích hợp nhất với phong thái của bạn. Sau khi nhấp sẽ tiến hành đóng dấu.'
            }
          </p>

          {/* Form Action Buttons */}
          <div className="flex items-center space-x-3.5 pt-2 border-t border-slate-200 shrink-0">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-2 border border-slate-250 text-xs font-black text-slate-600 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer uppercase tracking-wider"
            >
              Hủy bỏ thiết kế
            </button>
            <button
              type="button"
              onClick={handleApply}
              className="flex-1 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-black text-xs rounded-lg shadow-md transition-colors cursor-pointer uppercase tracking-wider flex items-center justify-center gap-1.5"
            >
              <Check className="w-4 h-4" />
              Áp Dụng & Đóng Dấu PDF
            </button>
          </div>

        </div>
      </motion.div>
    </div>
  );
}
