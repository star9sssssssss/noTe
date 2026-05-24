const VIEW_ICONS = {
  edit: (
    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
        d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
    </svg>
  ),
  split: (
    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
        d="M9 17V7m0 10a2 2 0 01-2 2H5a2 2 0 01-2-2V7a2 2 0 012-2h2a2 2 0 012 2m0 10a2 2 0 002 2h2a2 2 0 002-2M9 7a2 2 0 012-2h2a2 2 0 012 2m0 10V7" />
    </svg>
  ),
  preview: (
    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
        d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
        d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
    </svg>
  ),
};

const VIEW_LABELS = { edit: '编辑', split: '分屏', preview: '预览' };

export function Toolbar({
  activeTab,
  selectedFile,
  selectedCreated,
  selectedModified,
  viewMode,
  onViewModeChange,
  onDelete,
  saving,
  error,
  onDismissError,
}) {
  if (!selectedFile) return null;

  const formatTime = (iso) => {
    if (!iso) return '';
    const d = new Date(iso);
    return d.toLocaleDateString('zh-CN', { year: 'numeric', month: 'short', day: 'numeric' }) +
      ' ' + d.toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' });
  };

  return (
    <div className="h-12 flex items-center justify-between px-4 border-b border-slate-200 bg-white flex-shrink-0">
      {/* Left: file info */}
      <div className="flex items-center gap-3 min-w-0">
        <div className="flex items-center gap-2 min-w-0">
          <span className="w-1.5 h-1.5 rounded-full bg-primary-400 flex-shrink-0" />
          <span className="text-sm font-medium text-slate-700 truncate">
            {selectedFile}
          </span>
          <span className="text-[11px] text-slate-400 bg-slate-100 px-1.5 py-0.5 rounded flex-shrink-0">
            {activeTab === 'journals' ? '日志' : '笔记'}
          </span>
          {(selectedCreated || selectedModified) && (
            <span className="text-[11px] text-slate-400 flex-shrink-0">
              创建: {formatTime(selectedCreated)}  | 修改: {formatTime(selectedModified)}
            </span>
          )}
        </div>
        {saving && (
          <span className="text-[11px] text-amber-500 animate-pulse flex-shrink-0">保存中...</span>
        )}
      </div>

      {/* Right: actions */}
      <div className="flex items-center gap-2">
        {error && (
          <div className="flex items-center gap-2 bg-red-50 text-red-600 text-xs px-3 py-1.5 rounded-lg">
            <span className="truncate max-w-[200px]">{error}</span>
            <button onClick={onDismissError} className="hover:text-red-800 flex-shrink-0">
              <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
        )}

        <div className="flex bg-slate-100 rounded-lg p-0.5">
          {(['edit', 'split', 'preview']).map((mode) => (
            <button
              key={mode}
              onClick={() => onViewModeChange(mode)}
              className={`p-1.5 rounded-md transition-all duration-150 ${
                viewMode === mode
                  ? 'bg-white text-primary-600 shadow-sm'
                  : 'text-slate-400 hover:text-slate-600'
              }`}
              title={VIEW_LABELS[mode]}
            >
              {VIEW_ICONS[mode]}
            </button>
          ))}
        </div>

        <button
          onClick={onDelete}
          className="p-1.5 text-slate-400 hover:text-red-500 rounded-md hover:bg-red-50 transition-all"
          title="删除"
        >
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
              d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
          </svg>
        </button>
      </div>
    </div>
  );
}
