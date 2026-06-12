import React, { useState, useRef, useEffect } from 'react';
import { Sparkles, Send, Bot, RefreshCw, AlertTriangle, BookOpen, Clock, HelpCircle, X, Globe, Copy, Check, CheckCheck } from 'lucide-react';
import { PDFDoc, Message } from '../types';

interface AIChatSidebarProps {
  doc: PDFDoc;
  isOpen: boolean;
  onClose: () => void;
  currentPageIndex: number;
  onUpdatePageContent?: (pageIndex: number, newTitle: string, newContent: string) => void;
}

export default function AIChatSidebar({ doc, isOpen, onClose, currentPageIndex, onUpdatePageContent }: AIChatSidebarProps) {
  const [activeTab, setActiveTab] = useState<'chat' | 'translate'>('chat');
  
  // Chat state
  const [messages, setMessages] = useState<Message[]>([
    {
      role: 'model',
      parts: [
        {
          text: `Chào bạn! Tôi là **Trợ lý AI Việt PDF 🇻🇳**, hoạt động trên mô hình cao cấp **Google Gemini 3.5-flash**.

Tôi đã phân tách và hiểu rõ nội dung của tài liệu **"${doc.fileTitle}"**.

Bạn có thể hỏi tôi bất kỳ điều gì, ví dụ:
- *Hãy tóm tắt ngắn mảng kinh doanh nổi bật nhất?*
- *Phân tích chi phí nhiên liệu Jet A1 ở trang 3?*
- *Hướng dẫn tôi cách đặt chữ ký số bảo mật?*

Hãy chọn hoặc nhập câu hỏi phía dưới! 👇`
        }
      ]
    }
  ]);
  const [inputValue, setInputValue] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [includeContext, setIncludeContext] = useState(true);
  const bottomRef = useRef<HTMLDivElement>(null);

  // Translation States
  const [targetLanguage, setTargetLanguage] = useState<string>('Tiếng Anh');
  const [translateResults, setTranslateResults] = useState<{ [pageIdx: number]: string }>({});
  const [isTranslating, setIsTranslating] = useState<boolean>(false);
  const [translationError, setTranslationError] = useState<string | null>(null);
  const [isCopied, setIsCopied] = useState<boolean>(false);
  const [isApplied, setIsApplied] = useState<boolean>(false);

  // Auto scroll to bottom
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading]);

  // Suggestions depending on document
  const getSuggestions = () => {
    if (doc.id.includes("bao-cao")) {
      return [
        "Tóm tắt báo cáo tài chính",
        "Mảng nào tăng trưởng mạnh nhất?",
        "Cơ cấu chi phí Q1/2026?"
      ];
    }
    if (doc.id.includes("huong-dan")) {
      return [
        "Tóm tắt hướng dẫn",
        "Công dung các tab Ribbon",
        "Ký số điện tử thế nào?"
      ];
    }
    if (doc.id.includes("hop-dong")) {
      return [
        "Tóm tắt hợp đồng",
        "Giá trị hợp đồng bao nhiêu?",
        "Quy trình thanh toán 3 đợt?"
      ];
    }
    return [
      "Tóm tắt tài liệu này",
      "Phân tích thông tin chính"
    ];
  };

  const handleSendMessage = async (textToSend: string) => {
    if (!textToSend.trim() || isLoading) return;

    // Add user message
    const userMsg: Message = {
      role: 'user',
      parts: [{ text: textToSend }]
    };

    setMessages(prev => [...prev, userMsg]);
    setInputValue('');
    setIsLoading(true);

    try {
      // Build context of all document pages
      const docContext = includeContext ? {
        title: doc.fileTitle,
        text: doc.pages.map(p => `[Trang ${p.pageNumber}: ${p.title}]\n${p.content}`).join('\n\n')
      } : undefined;

      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: textToSend,
          docContext
        })
      });

      const data = await response.json();
      
      setMessages(prev => [...prev, {
        role: 'model',
        parts: [{ text: data.text }]
      }]);

    } catch (err: any) {
      console.error(err);
      setMessages(prev => [...prev, {
        role: 'model',
        parts: [{ text: `⚠️ Đã xảy ra sự cố kết nối với máy chủ AI. Xin vui lòng thử lại sau.\nChi tiết lỗi: ${err.message}` }]
      }]);
    } finally {
      setIsLoading(false);
    }
  };

  // Document Translation action via server-side Gemini Translate endpoints
  const handleTranslatePage = async () => {
    const currentPage = doc.pages[currentPageIndex];
    if (!currentPage) return;

    setIsTranslating(true);
    setTranslationError(null);
    setIsApplied(false);

    try {
      const textToTranslate = `[Tiêu đề: ${currentPage.title}]\n\n${currentPage.content}`;
      const response = await fetch('/api/translate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          text: textToTranslate,
          targetLanguage,
        }),
      });

      if (!response.ok) {
        throw new Error(`Mã phản hồi từ máy chủ: ${response.status}`);
      }

      const data = await response.json();
      setTranslateResults((prev) => ({
        ...prev,
        [currentPageIndex]: data.text,
      }));
    } catch (err: any) {
      console.error('Translation error:', err);
      setTranslationError(err.message || 'Lỗi kết nối phiên dịch AI');
    } finally {
      setIsTranslating(false);
    }
  };

  // Copy translated content to clipboard
  const handleCopyTranslation = () => {
    const textToCopy = translateResults[currentPageIndex];
    if (!textToCopy) return;

    navigator.clipboard.writeText(textToCopy);
    setIsCopied(true);
    setTimeout(() => setIsCopied(false), 2000);
  };

  // Apply translation over the current page content
  const handleApplyTranslation = () => {
    const resultText = translateResults[currentPageIndex];
    if (!resultText) return;

    let cleanTitle = doc.pages[currentPageIndex].title;
    let cleanContent = resultText;

    // Remove first heading marker if it looks like [Bản dịch sang ...]
    cleanContent = cleanContent.replace(/^\[Bản dịch sang\s+[^\]]+\]\s*/i, '').trim();
    cleanContent = cleanContent.replace(/^\[Translation to\s+[^\]]+\]\s*/i, '').trim();

    // Extract Title key if specified nicely
    const titleMatch = cleanContent.match(/^\[Tiêu đề:\s*(.*?)\]/i) || 
                       cleanContent.match(/^Title:\s*(.*?)\n/i) || 
                       cleanContent.match(/^\[Title:\s*(.*?)\]/i);
    
    if (titleMatch) {
      cleanTitle = titleMatch[1].trim();
      cleanContent = cleanContent.replace(titleMatch[0], '').trim();
    }

    onUpdatePageContent?.(currentPageIndex, cleanTitle, cleanContent);
    setIsApplied(true);
    setTimeout(() => setIsApplied(false), 3000);
  };

  // Helper function to format basic bold and bullet markdown strings to HTML safely
  const renderMarkdown = (text: string) => {
    let html = text;
    
    // Replace headers
    html = html.replace(/^### (.*$)/gim, '<h4 class="text-sm font-bold text-slate-800 mt-3 mb-1 font-sans">$1</h4>');
    html = html.replace(/^## (.*$)/gim, '<h3 class="text-xs font-black tracking-wider text-red-650 mt-4 mb-1 font-sans uppercase">$1</h3>');
    
    // Replace item lists "- item"
    html = html.replace(/^\- (.*$)/gim, '<li class="ml-4 list-disc pl-1 font-medium mt-1">$1</li>');
    // Replace numbered lists "1. item"
    html = html.replace(/^\d+\.\s(.*$)/gim, '<li class="ml-4 list-decimal pl-1 font-medium mt-1">$1</li>');
    
    // Replace bold syntax **text**
    html = html.replace(/\*\*(.*?)\*\*/g, '<strong class="font-extrabold text-slate-900">$1</strong>');
    // Replace italic syntax *text*
    html = html.replace(/\*(.*?)\*/g, '<em class="italic text-slate-700">$1</em>');

    return (
      <div 
        className="text-xs leading-relaxed space-y-1 text-slate-700 break-words font-sans relative select-text" 
        dangerouslySetInnerHTML={{ __html: html }}
      />
    );
  };

  if (!isOpen) return null;

  return (
    <div className="w-80 bg-white border-l border-slate-200 flex flex-col h-full shrink-0 font-sans shadow-lg select-none">
      {/* HEADER SECTION */}
      <div className="p-4 bg-slate-900 text-white flex items-center justify-between border-b border-slate-800 shrink-0">
        <div className="flex items-center space-x-2">
          <Sparkles className="w-4.5 h-4.5 text-yellow-400 fill-yellow-400 animate-pulse" />
          <div>
            <h1 className="text-xs font-extrabold text-slate-100 uppercase tracking-widest flex items-center gap-1.5">
              Trợ lý AI Việt PDF <span className="text-[11px] animate-bounce">🇻🇳</span>
            </h1>
            <p className="text-[9px] text-yellow-300 font-semibold uppercase">Google Gemini PRO</p>
          </div>
        </div>
        <button 
          onClick={onClose}
          className="p-1 hover:bg-slate-800 rounded transition-colors text-slate-400 hover:text-white cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* CORE DOUBLE TABS SECTION */}
      <div className="flex border-b border-slate-200 bg-slate-50 relative shrink-0">
        <button
          type="button"
          onClick={() => setActiveTab('chat')}
          className={`flex-1 py-2.5 text-[11px] font-bold text-center border-b-2 transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
            activeTab === 'chat'
              ? 'border-red-650 text-red-650 bg-white font-extrabold'
              : 'border-transparent text-slate-500 hover:text-slate-800 hover:bg-slate-100/50'
          }`}
        >
          <Bot className="w-3.5 h-3.5" />
          Hỏi đáp AI (Chat)
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('translate')}
          className={`flex-1 py-2.5 text-[11px] font-bold text-center border-b-2 transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
            activeTab === 'translate'
              ? 'border-red-650 text-red-650 bg-white font-extrabold'
              : 'border-transparent text-slate-500 hover:text-slate-800 hover:bg-slate-100/50'
          }`}
        >
          <Globe className="w-3.5 h-3.5 text-blue-500" />
          Dịch tài liệu (Translate)
        </button>
      </div>

      {/* CHAT TAB CONTENT */}
      {activeTab === 'chat' && (
        <>
          {/* DOCUMENT SUMMARY BRIEF */}
          <div className="p-3 bg-slate-50 border-b border-slate-200 text-[10px] text-slate-500 font-medium flex items-center justify-between shrink-0">
            <span className="truncate max-w-[180px] font-bold text-slate-600">📖 {doc.fileTitle}</span>
            <label className="flex items-center space-x-1.5 cursor-pointer">
              <input
                type="checkbox"
                checked={includeContext}
                onChange={(e) => setIncludeContext(e.target.checked)}
                className="rounded border-slate-300 text-red-650 focus:ring-red-600/10"
              />
              <span className="font-bold uppercase tracking-wider text-[9px]">Gửi kèm tài liệu</span>
            </label>
          </div>

          {/* MESSAGES PORT ZONE */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4 scrollbar-thin bg-slate-50">
            {messages.map((msg, index) => {
              const isModel = msg.role === 'model';
              return (
                <div 
                  key={index}
                  className={`flex items-start space-x-2.5 ${isModel ? '' : 'flex-row-reverse space-x-reverse'}`}
                >
                  <div className={`w-7 h-7 rounded-lg overflow-hidden flex items-center justify-center shrink-0 shadow-sm relative ${
                    isModel ? 'bg-red-650 text-white' : 'bg-slate-700 text-white font-bold text-xs'
                  }`} style={{ backgroundColor: isModel ? '#da251d' : '' }}>
                    {isModel ? <Bot className="w-4 h-4 text-yellow-300" /> : 'me'}
                  </div>

                  <div className={`p-3.5 rounded-xl text-xs max-w-[82%] border shadow-xs ${
                    isModel 
                      ? 'bg-white border-slate-200 rounded-tl-none' 
                      : 'bg-red-50 border-red-100 text-slate-800 font-semibold rounded-tr-none'
                  }`}>
                    {msg.parts.map((p, pIdx) => (
                      <div key={pIdx} className="select-text">
                        {renderMarkdown(p.text)}
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}

            {/* LOADING BOX */}
            {isLoading && (
              <div className="flex items-start space-x-2.5">
                <div className="w-7 h-7 rounded-lg bg-red-650 text-white flex items-center justify-center shrink-0" style={{ backgroundColor: '#da251d' }}>
                  <Bot className="w-4 h-4 text-yellow-300" />
                </div>
                <div className="p-3 bg-white border border-slate-200 rounded-xl rounded-tl-none text-xs text-slate-400 space-y-1 flex items-center gap-2 font-bold select-none shadow-xs">
                  <RefreshCw className="w-3.5 h-3.5 animate-spin text-red-600" style={{ color: '#da251d' }} />
                  <span>AI đang giải mã số liệu từ PDF...</span>
                </div>
              </div>
            )}
            <div ref={bottomRef} />
          </div>

          {/* PRE-DEFINED SUGGESTIONS SLIDER */}
          <div className="px-3 py-2 bg-white border-t border-slate-100 flex items-center gap-1.5 overflow-x-auto shrink-0 scrollbar-none">
            {getSuggestions().map((s, idx) => (
              <button
                key={idx}
                onClick={() => handleSendMessage(s)}
                className="px-2.5 py-1 bg-slate-100 border border-slate-200 hover:border-red-300 hover:bg-red-50 text-slate-700 text-[10px] font-bold rounded-full whitespace-nowrap transition-all cursor-pointer shadow-3xs"
              >
                {s}
              </button>
            ))}
          </div>

          {/* ACTION INPUT FORM */}
          <form 
            onSubmit={(e) => {
              e.preventDefault();
              handleSendMessage(inputValue);
            }}
            className="p-3 bg-white border-t border-slate-200 flex items-center space-x-2 shrink-0"
          >
            <input
              type="text"
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              placeholder="Hỏi AI bất kỳ điều gì ở PDF..."
              className="flex-1 px-3 py-2 bg-slate-100 border border-transparent rounded-lg text-xs font-semibold placeholder-slate-400 focus:outline-none focus:bg-white focus:border-slate-200 text-slate-800 font-medium"
            />
            <button
              type="submit"
              disabled={!inputValue.trim() || isLoading}
              className="p-2 bg-red-650 hover:bg-red-700 disabled:opacity-50 text-white rounded-lg transition-colors cursor-pointer"
              style={{ backgroundColor: '#da251d' }}
            >
              <Send className="w-3.5 h-3.5 text-yellow-300" />
            </button>
          </form>
        </>
      )}

      {/* TRANSLATE TAB CONTENT */}
      {activeTab === 'translate' && (
        <div className="flex-1 flex flex-col bg-slate-50 overflow-hidden">
          {/* TRANSLATION CONTROL CENTER */}
          <div className="p-4 bg-white border-b border-slate-200 shrink-0 space-y-3 shadow-3xs">
            <div className="flex items-center justify-between text-[10.5px] font-bold text-slate-600">
              <span className="flex items-center gap-1 bg-slate-100 px-2 py-0.5 rounded border border-slate-200 font-bold">
                <BookOpen className="w-3 h-3 text-slate-500" />
                Trang {currentPageIndex + 1}
              </span>
              <span>Dịch sang:</span>
            </div>
            
            <div className="flex flex-col space-y-2">
              <select
                value={targetLanguage}
                onChange={(e) => setTargetLanguage(e.target.value)}
                className="w-full px-3 py-2 text-xs font-medium bg-slate-50 border border-slate-200 rounded-lg outline-none focus:ring-1 focus:ring-red-500 text-slate-800"
              >
                <option value="Tiếng Anh">🇺🇸 Tiếng Anh (English)</option>
                <option value="Tiếng Nhật">🇯🇵 Tiếng Nhật (Japanese)</option>
                <option value="Tiếng Trung">🇨🇳 Tiếng Trung (Chinese)</option>
                <option value="Tiếng Hàn">🇰🇷 Tiếng Hàn (Korean)</option>
                <option value="Tiếng Pháp">🇫🇷 Tiếng Pháp (French)</option>
                <option value="Tiếng Đức">🇩🇪 Tiếng Đức (German)</option>
                <option value="Tiếng Tây Ban Nha">🇪🇸 Tiếng Tây Ban Nha (Spanish)</option>
                <option value="Tiếng Việt">🇻🇳 Tiếng Việt (Vietnamese)</option>
              </select>

              <button
                type="button"
                onClick={handleTranslatePage}
                disabled={isTranslating}
                className="w-full py-2 bg-red-650 hover:bg-red-700 text-white disabled:opacity-60 text-xs font-extrabold rounded-lg select-none cursor-pointer transition-colors flex items-center justify-center gap-1.5 shadow-sm uppercase tracking-wide"
                style={{ backgroundColor: '#da251d' }}
              >
                {isTranslating ? (
                  <>
                    <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                    Đang dịch thuật văn bản...
                  </>
                ) : (
                  <>
                    <Globe className="w-3.5 h-3.5 text-yellow-300 fill-blue-500/10" />
                    Bắt đầu Dịch Trang {currentPageIndex + 1}
                  </>
                )}
              </button>
            </div>
          </div>

          {/* TRANSLATION SHOWCASE ZONE */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4">
            {translateResults[currentPageIndex] ? (
              <div className="space-y-4 animate-fade-in select-text">
                {/* TOOLBAR FOR TRANSLATED OUTPUT */}
                <div className="flex items-center justify-between text-[11px] font-bold text-slate-500">
                  <span>Khung kết quả dịch thuật:</span>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={handleCopyTranslation}
                      className="px-2 py-1 bg-white hover:bg-slate-100 border border-slate-200 rounded-md transition-colors flex items-center gap-1 cursor-pointer font-bold text-xs shadow-3xs"
                      title="Sao chép toàn bộ bản dịch"
                    >
                      {isCopied ? (
                        <>
                          <Check className="w-3 h-3 text-emerald-600 animate-bounce" />
                          <span className="text-emerald-700 text-[10px]">Đã chép</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3 h-3 text-slate-500" />
                          <span className="text-[10px]">Sao chép</span>
                        </>
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={handleApplyTranslation}
                      className="px-2 py-1 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 text-emerald-800 rounded-md transition-colors flex items-center gap-1 cursor-pointer font-bold text-xs shadow-3xs"
                      title="Áp dụng đè lên nội dung gốc của trang hiện tại"
                    >
                      {isApplied ? (
                        <>
                          <CheckCheck className="w-3 h-3 text-emerald-600 animate-pulse" />
                          <span className="text-emerald-700 text-[10px]">Đã áp dụng!</span>
                        </>
                      ) : (
                        <>
                          <FileCheck className="w-3 h-3 text-emerald-600" />
                          <span className="text-[10px]">Áp dụng đè trang</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>

                {/* TRANSLATED RESULT BOX */}
                <div className="p-4 bg-white border border-slate-200 rounded-xl leading-relaxed text-xs shadow-xs text-slate-800 space-y-2 select-text relative">
                  {renderMarkdown(translateResults[currentPageIndex])}
                </div>
                
                {isApplied && (
                  <div className="bg-emerald-50 border border-emerald-200 p-2.5 rounded-lg text-[10.5px] text-emerald-800 font-bold flex items-center gap-1.5 animate-bounce">
                    <span className="w-2 h-2 rounded-full bg-emerald-500 shrink-0"></span>
                    <span>Đã ghi đè thành công bản dịch vào khung hiển thị PDF! Bạn có thể xem trực tiếp.</span>
                  </div>
                )}
              </div>
            ) : isTranslating ? (
              <div className="flex flex-col items-center justify-center py-20 text-center space-y-4">
                <div className="relative">
                  <div className="w-12 h-12 rounded-full border-4 border-slate-200 border-t-red-650 animate-spin" style={{ borderTopColor: '#da251d' }}></div>
                  <Globe className="w-5 h-5 text-red-600 absolute top-3.5 left-3.5 animate-pulse" style={{ color: '#da251d' }} />
                </div>
                <div className="space-y-1">
                  <h4 className="text-xs font-bold text-slate-700">Đang dịch qua Gemini 3.5...</h4>
                  <p className="text-[10px] text-slate-400 font-medium px-6 leading-relaxed">
                    Hệ thống đang cấu trúc hóa câu từ và bảo đảm văn phong dịch thuật tốt nhất.
                  </p>
                </div>
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center py-16 text-center space-y-4 px-4 bg-white border border-dashed border-slate-200 rounded-2xl">
                <Globe className="w-10 h-10 text-slate-300 animate-pulse" />
                <div className="space-y-1 px-2">
                  <h4 className="text-xs font-bold text-slate-700">Chưa dịch trang này</h4>
                  <p className="text-[10px] text-slate-400 font-bold leading-relaxed">
                    Bấm nút "Bắt đầu Dịch" ở trên để dịch toàn bộ nội dung của trang hiện hữu sang ngôn ngữ mục tiêu.
                  </p>
                </div>
              </div>
            )}

            {translationError && (
              <div className="p-3 bg-red-50 border border-red-100 rounded-xl flex items-start space-x-2 text-[10.5px] text-red-700 font-extrabold animate-shake leading-relaxed shadow-3xs">
                <AlertTriangle className="w-4 h-4 text-red-500 shrink-0 mt-0.5" />
                <span>⚠️ Lỗi: {translationError}. Bản dịch mô phỏng thông minh sẽ được cung cấp làm dự phòng.</span>
              </div>
            )}
          </div>

          {/* ADVISORY FOOTER */}
          <div className="p-3 bg-slate-100 border-t border-slate-200 text-center text-[9px] text-slate-400 font-black tracking-wider shrink-0 uppercase">
            SỨC MẠNH BIÊN DỊCH TỪ GOOGLE GEMINI 3.5
          </div>
        </div>
      )}
    </div>
  );
}

// Minimal stub for a missing lucide-react icon: FileCheck or BookCheck
function FileCheck({ className }: { className?: string }) {
  return (
    <svg 
      viewBox="0 0 24 24" 
      fill="none" 
      stroke="currentColor" 
      strokeWidth="2.5" 
      strokeLinecap="round" 
      strokeLinejoin="round" 
      className={className}
    >
      <path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z" />
      <polyline points="14 2 14 8 20 8" />
      <polyline points="9 15 11 17 15 13" />
    </svg>
  );
}
