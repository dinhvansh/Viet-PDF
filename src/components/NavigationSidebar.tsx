import React from 'react';
import { 
  FileText, List, MessageSquare, Paperclip, ChevronLeft, ChevronRight, 
  Bookmark, User, Calendar
} from 'lucide-react';
import { PDFDoc, Comment } from '../types';

type SidebarTab = 'thumbnails' | 'outline' | 'comments' | 'attachments';

interface NavigationSidebarProps {
  doc: PDFDoc;
  activeSidebarTab: SidebarTab;
  onSidebarTabChange: (tab: SidebarTab) => void;
  isOpen: boolean;
  onToggleOpen: () => void;
  currentPageIndex: number;
  onPageSelect: (pageIndex: number) => void;
}

export default function NavigationSidebar({
  doc,
  activeSidebarTab,
  onSidebarTabChange,
  isOpen,
  onToggleOpen,
  currentPageIndex,
  onPageSelect
}: NavigationSidebarProps) {
  const tabs: { key: SidebarTab; label: string; icon: React.ReactNode }[] = [
    { key: 'thumbnails', label: 'Xem trước các Trang', icon: <FileText className="w-5 h-5" /> },
    { key: 'outline', label: 'Mục lục Hợp đồng/Báo cáo', icon: <List className="w-5 h-5" /> },
    { key: 'comments', label: 'Ý kiến Nhận xét', icon: <MessageSquare className="w-5 h-5" /> },
    { key: 'attachments', label: 'Tệp đính kèm', icon: <Paperclip className="w-5 h-5" /> },
  ];

  // Flat list of comment annotations for presentation
  const allComments: Comment[] = [];
  doc.annotations.comments.forEach(c => {
    allComments.push(c);
    if (c.replies) {
      c.replies.forEach(r => {
        // replies are marked as the same original page index for simplicity
        allComments.push({ ...r, pageIndex: c.pageIndex });
      });
    }
  });

  return (
    <div className="flex bg-slate-100 border-r border-slate-200 select-none h-full shrink-0 font-sans">
      {/* EXTREME LEFT VERTICAL ICON STRIP (ALWAYS VISIBLE) */}
      <div className="w-14 bg-slate-800 flex flex-col justify-between items-center py-4 border-r border-slate-900 text-slate-400 shrink-0 h-full">
        <div className="flex flex-col gap-5 items-center w-full">
          {tabs.map((tab) => {
            const isTabActive = isOpen && activeSidebarTab === tab.key;
            return (
              <button
                key={tab.key}
                id={`sidebar-tab-toggle-${tab.key}`}
                onClick={() => {
                  if (isTabActive) {
                    onToggleOpen();
                  } else {
                    onSidebarTabChange(tab.key);
                    if (!isOpen) onToggleOpen();
                  }
                }}
                className={`p-2.5 rounded-lg transition-all relative group cursor-pointer ${
                  isTabActive
                    ? 'bg-red-650 text-white shadow shadow-red-600/20'
                    : 'hover:bg-slate-700 hover:text-white'
                }`}
                style={{ backgroundColor: isTabActive ? '#da251d' : '' }}
                title={tab.label}
              >
                {tab.icon}
                {/* Tooltip bubble */}
                <div className="absolute left-16 top-1/2 -translate-y-1/2 px-2.5 py-1 bg-slate-950 text-white text-[10px] font-bold rounded shadow-lg opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none z-50">
                  {tab.label}
                </div>
              </button>
            );
          })}
        </div>

        {/* Core Collapse Arrow */}
        <button
          onClick={onToggleOpen}
          className="p-1 px-1.5 rounded-md hover:bg-slate-700 hover:text-white transition-colors cursor-pointer"
        >
          {isOpen ? <ChevronLeft className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
        </button>
      </div>

      {/* EXPANDED SUB-SIDEBAR TRAY PANEL */}
      {isOpen && (
        <div className="w-64 bg-slate-50 flex flex-col h-full border-r border-slate-200 shadow-inner">
          <div className="p-3 border-b border-slate-200 flex items-center justify-between bg-white text-slate-800">
            <span className="text-xs font-black tracking-wide uppercase text-slate-500">
              {activeSidebarTab === 'thumbnails' && 'Trang Xem Trước'}
              {activeSidebarTab === 'outline' && 'Mục lục Tài liệu'}
              {activeSidebarTab === 'comments' && 'Bảng Nhận xét'}
              {activeSidebarTab === 'attachments' && 'Đính kèm đính kèm'}
            </span>
            <span className="text-[10px] bg-slate-100 border border-slate-200 px-2 py-0.5 rounded-full font-bold text-slate-500">
              PDF
            </span>
          </div>

          <div className="flex-1 overflow-y-auto p-3 scrollbar-thin">
            {/* THUMBNAILS TRAY LIST */}
            {activeSidebarTab === 'thumbnails' && (
              <div className="space-y-4">
                {doc.pages.map((page, index) => {
                  const isActive = currentPageIndex === index;
                  return (
                    <div
                      key={page.pageNumber}
                      id={`thumbnail-page-${index}`}
                      onClick={() => onPageSelect(index)}
                      className={`flex flex-col items-center p-2 rounded-lg cursor-pointer border transition-all ${
                        isActive
                           ? 'bg-red-50 border-red-500 shadow-xs'
                          : 'bg-white border-slate-200 hover:border-slate-300'
                      }`}
                    >
                      {/* Paper block representation */}
                      <div className="w-32 h-44 bg-white border border-slate-300 rounded shadow-xs flex flex-col justify-between p-2 relative overflow-hidden text-[6px] text-slate-400">
                        {/* Fake layout structure in mini paper */}
                        <div className="w-full h-1 bg-red-600/80 rounded mb-1.5" style={{ backgroundColor: '#da251d' }}></div>
                        <div className="flex-1 space-y-1">
                          <div className="w-full h-1 bg-slate-200 rounded"></div>
                          <div className="w-10/12 h-1 bg-slate-200 rounded"></div>
                          <div className="w-11/12 h-1 bg-slate-200 rounded"></div>
                          <div className="w-full h-4 bg-slate-100 border border-slate-200 flex items-center justify-center text-[4px] rounded italic">
                            {page.hasChart ? '[Biểu đồ minh họa]' : '[Bảng biểu số liệu]'}
                          </div>
                          <div className="w-9/12 h-1 bg-slate-200 rounded"></div>
                        </div>

                        {/* Stamped visual marker if present */}
                        {doc.annotations.stamps.some(s => s.pageIndex === index) && (
                          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 rotate-12 scale-50 bg-rose-100 border border-rose-500 text-rose-500 font-black text-[5px] px-1 py-0.5 rounded">
                            APPROVED
                          </div>
                        )}
                        
                        {/* Page number badge */}
                        <div className="text-right text-[8px] font-bold text-slate-500 mt-1">
                          {page.pageNumber}
                        </div>
                      </div>
                      <span className="text-[10px] text-slate-500 font-bold mt-1.5">Trang {page.pageNumber}</span>
                    </div>
                  );
                })}
              </div>
            )}

            {/* OUTLINE / BOOKMARKS TREE */}
            {activeSidebarTab === 'outline' && (
              <div className="space-y-1">
                {doc.pages.map((page, index) => (
                  <button
                    key={page.pageNumber}
                    onClick={() => onPageSelect(index)}
                    className="w-full text-left px-2.5 py-2 hover:bg-slate-200 text-xs text-slate-700 rounded-md font-semibold flex items-center gap-2 transition-colors cursor-pointer border-b border-transparent"
                  >
                    <Bookmark className="w-3.5 h-3.5 text-red-600 shrink-0" style={{ color: '#da251d' }} />
                    <span className="truncate">{page.title}</span>
                  </button>
                ))}
              </div>
            )}

            {/* COMMENTS PANEL */}
            {activeSidebarTab === 'comments' && (
              <div className="space-y-3">
                {allComments.length === 0 ? (
                  <div className="text-center py-8 text-xs text-slate-400 font-medium">
                    Chưa có ý kiến nhận xét nào được gắn lên tệp này.
                  </div>
                ) : (
                  allComments.map((comment) => (
                    <div
                      key={comment.id}
                      onClick={() => onPageSelect(comment.pageIndex)}
                      className="p-3 bg-white border border-slate-200 rounded-lg hover:border-red-300 transition-colors cursor-pointer text-left space-y-1 shadow-2xs"
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] font-bold text-slate-500 flex items-center gap-1">
                          <User className="w-3 h-3 text-red-600" style={{ color: '#da251d' }} />
                          {comment.author.split(' ')[0]}
                        </span>
                        <span className="text-[9px] font-bold bg-slate-100 px-1.5 py-0.5 rounded text-slate-500">
                          Trang {comment.pageIndex + 1}
                        </span>
                      </div>
                      <p className="text-xs text-slate-800 font-medium line-clamp-2">
                        {comment.text}
                      </p>
                      <div className="flex items-center text-[9px] text-slate-400 gap-1 pt-1 border-t border-slate-100">
                        <Calendar className="w-2.5 h-2.5" />
                        <span>{comment.date.split(' ')[0]}</span>
                      </div>
                    </div>
                  ))
                )}
              </div>
            )}

            {/* ATTACHMENTS LIST */}
            {activeSidebarTab === 'attachments' && (
              <div className="text-center py-10">
                <Paperclip className="w-10 h-10 text-slate-300 mx-auto mb-2" />
                <h3 className="text-xs font-bold text-slate-700">Tệp đính kèm trống</h3>
                <p className="text-[10px] text-slate-400 mt-1">Không thấy tệp đính kèm nào bổ trợ cho văn bản PDF này.</p>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
