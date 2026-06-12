import React, { useState, useRef, useEffect } from 'react';
import { Sparkles, Send, Bot, RefreshCw, AlertTriangle, BookOpen, Clock, HelpCircle, X } from 'lucide-react';
import { PDFDoc, Message } from '../types';

interface AIChatSidebarProps {
  doc: PDFDoc;
  isOpen: boolean;
  onClose: () => void;
}

export default function AIChatSidebar({ doc, isOpen, onClose }: AIChatSidebarProps) {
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
        "Công dụng các tab Ribbon",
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

  // Helper function to format basic bold and bullet markdown strings to HTML safely
  const renderMarkdown = (text: string) => {
    let html = text;
    
    // Replace headers
    html = html.replace(/^### (.*$)/gim, '<h4 class="text-sm font-bold text-slate-800 mt-3 mb-1 font-sans">$1</h4>');
    html = html.replace(/^## (.*$)/gim, '<h3 class="text-xs font-black tracking-wider text-red-600 mt-4 mb-1 font-sans uppercase">$1</h3>');
    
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
    </div>
  );
}
