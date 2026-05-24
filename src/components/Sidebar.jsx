import { useState, useEffect } from 'react';

const NEW_FILE_ICON = (
  <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
  </svg>
);

const JOURNAL_ICON = (
  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
      d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
  </svg>
);

const NOTE_ICON = (
  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
      d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
  </svg>
);

const TEMPLATE_ICON = (
  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
      d="M4 5a1 1 0 011-1h14a1 1 0 011 1v2a1 1 0 01-1 1H5a1 1 0 01-1-1V5zm0 8a1 1 0 011-1h6a1 1 0 011 1v6a1 1 0 01-1 1H5a1 1 0 01-1-1v-6zm12 0a1 1 0 011-1h2a1 1 0 011 1v6a1 1 0 01-1 1h-2a1 1 0 01-1-1v-6z" />
  </svg>
);

function formatDate(isoString) {
  const d = new Date(isoString);
  const now = new Date();
  const diff = now - d;
  const mins = Math.floor(diff / 60000);
  const hours = Math.floor(diff / 3600000);
  const days = Math.floor(diff / 86400000);

  if (mins < 1) return '刚刚';
  if (mins < 60) return `${mins}分钟前`;
  if (hours < 24) return `${hours}小时前`;
  if (days < 7) return `${days}天前`;
  return d.toLocaleDateString('zh-CN', { month: 'short', day: 'numeric' });
}

export function Sidebar({ activeTab, onTabChange, files, selectedFile, onSelectFile, onCreateClick, onDelete, onManageTemplates }) {
  const [search, setSearch] = useState('');
  const [contextMenu, setContextMenu] = useState(null);

  useEffect(() => {
    if (!contextMenu) return;
    const close = () => setContextMenu(null);
    document.addEventListener('click', close);
    return () => document.removeEventListener('click', close);
  }, [contextMenu]);

  const handleContextMenu = (e, fileName) => {
    e.preventDefault();
    e.stopPropagation();
    onSelectFile(fileName);
    setContextMenu({ x: e.clientX, y: e.clientY });
  };

  const filtered = files.filter((f) =>
    f.name.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="w-72 h-full flex flex-col bg-slate-50/80 border-r border-slate-200 select-none">
      {/* App header */}
      <div className="px-5 py-5 border-b border-slate-200/80">
        <h1 className="text-xl font-bold text-slate-800 tracking-tight">
          <span className="text-primary-500">no</span>Te
        </h1>
        <p className="text-xs text-slate-400 mt-0.5">本地笔记管理</p>
      </div>

      {/* Tabs */}
      <div className="px-3 py-3 flex gap-1 bg-slate-100/50 border-b border-slate-200/80">
        <button
          onClick={() => onTabChange('journals')}
          className={`tab-btn flex items-center gap-1.5 flex-1 justify-center ${activeTab === 'journals' ? 'active' : ''}`}
        >
          {JOURNAL_ICON}
          日志
        </button>
        <button
          onClick={() => onTabChange('notes')}
          className={`tab-btn flex items-center gap-1.5 flex-1 justify-center ${activeTab === 'notes' ? 'active' : ''}`}
        >
          {NOTE_ICON}
          笔记
        </button>
      </div>

      {/* Search */}
      <div className="px-3 py-2.5">
        <div className="relative">
          <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
          <input
            type="text"
            placeholder="搜索..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-3 py-1.5 text-xs rounded-lg border border-slate-200 bg-white
                       focus:outline-none focus:ring-2 focus:ring-primary-300 focus:border-transparent
                       placeholder-slate-400 transition-all"
          />
        </div>
      </div>

      {/* File list */}
      <div className="flex-1 overflow-y-auto px-2 py-1">
        {filtered.length === 0 ? (
          <div className="text-center py-10">
            <p className="text-xs text-slate-400">
              {search ? '无匹配结果' : '暂无文件'}
            </p>
          </div>
        ) : (
          filtered.map((file) => (
            <div
              key={file.name}
              onClick={() => onSelectFile(file.name)}
              onContextMenu={(e) => handleContextMenu(e, file.name)}
              className={`sidebar-item flex items-center gap-2.5 ${selectedFile === file.name ? 'active' : ''}`}
            >
              {activeTab === 'journals' ? JOURNAL_ICON : NOTE_ICON}
              <div className="flex-1 min-w-0">
                <span className="block truncate text-sm">{file.name}</span>
                <span className="text-[10px] text-slate-400 leading-tight">
                  创建: {formatDate(file.created)} · 修改: {formatDate(file.modified)}
                </span>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Bottom actions */}
      <div className="p-3 border-t border-slate-200/80 space-y-2">
        <button
          onClick={onCreateClick}
          className="w-full flex items-center justify-center gap-2 btn-primary text-sm"
        >
          {NEW_FILE_ICON}
          新建{activeTab === 'journals' ? '日志' : '笔记'}
        </button>
        <button
          onClick={onManageTemplates}
          className="w-full flex items-center justify-center gap-2 text-xs text-slate-500
                     hover:text-slate-700 hover:bg-slate-100 py-2 rounded-lg transition-all"
        >
          {TEMPLATE_ICON}
          管理模板
        </button>
      </div>

      {contextMenu && (
        <div
          className="fixed z-50 bg-white rounded-lg shadow-lg border border-slate-200 py-1 min-w-[160px]"
          style={{ left: contextMenu.x, top: contextMenu.y }}
        >
          <button
            className="w-full flex items-center gap-2.5 px-3 py-2 text-sm text-slate-700 hover:bg-slate-50 transition-colors"
            onClick={() => { onCreateClick(); setContextMenu(null); }}
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
            新建{activeTab === 'journals' ? '日志' : '笔记'}
          </button>
          <button
            className="w-full flex items-center gap-2.5 px-3 py-2 text-sm text-red-600 hover:bg-red-50 transition-colors"
            onClick={() => { onDelete(); setContextMenu(null); }}
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
            </svg>
            删除
          </button>
        </div>
      )}
    </div>
  );
}
