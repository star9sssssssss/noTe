import { useState, useEffect } from 'react';
import { api } from '../api';

export function TemplateModal({ onClose }) {
  const [templates, setTemplates] = useState([]);
  const [editing, setEditing] = useState(null); // null = list view, {id, name, content} = editing
  const [isCreating, setIsCreating] = useState(false);
  const [name, setName] = useState('');
  const [content, setContent] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [deleteConfirm, setDeleteConfirm] = useState(null);

  const loadTemplates = async () => {
    try {
      const data = await api.listTemplates();
      setTemplates(data);
    } catch (err) {
      setError('加载模板失败：' + err.message);
    }
  };

  useEffect(() => {
    loadTemplates();
  }, []);

  const handleOverlayClick = (e) => {
    if (e.target === e.currentTarget && !editing && !isCreating) {
      onClose();
    }
  };

  const startCreate = () => {
    setIsCreating(true);
    setName('');
    setContent(`---
type: template
name: 新模板
---

# 新模板

`);
  };

  const startEdit = async (tmpl) => {
    try {
      setLoading(true);
      const data = await api.getTemplate(tmpl.id);
      setEditing({ id: tmpl.id, name: tmpl.name });
      setName(tmpl.name);
      setContent(data.content);
    } catch (err) {
      setError('加载模板失败：' + err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    if (!name.trim()) {
      setError('请输入模板名称');
      return;
    }
    setLoading(true);
    setError('');
    try {
      if (isCreating) {
        await api.createTemplate({ name: name.trim(), content });
      } else if (editing) {
        await api.updateTemplate(editing.id, content);
      }
      setIsCreating(false);
      setEditing(null);
      await loadTemplates();
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (tmpl) => {
    try {
      await api.deleteTemplate(tmpl.id);
      setDeleteConfirm(null);
      await loadTemplates();
    } catch (err) {
      setError('删除模板失败：' + err.message);
    }
  };

  const handleCancel = () => {
    setIsCreating(false);
    setEditing(null);
    setError('');
  };

  const isEditing = editing !== null || isCreating;

  return (
    <div
      className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-center justify-center"
      onClick={handleOverlayClick}
    >
      <div className="bg-white rounded-2xl shadow-2xl w-[640px] max-w-[90vw] max-h-[85vh] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 flex-shrink-0">
          <h2 className="text-lg font-semibold text-slate-800">
            {isEditing ? (isCreating ? '新建模板' : '编辑模板') : '模板管理'}
          </h2>
          <button
            onClick={onClose}
            className="p-1 text-slate-400 hover:text-slate-600 rounded-lg hover:bg-slate-100 transition-all"
          >
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {isEditing ? (
          /* Edit/Create Form */
          <div className="flex-1 flex flex-col min-h-0">
            <div className="px-6 py-4 space-y-4 flex-1 flex flex-col min-h-0">
              <div>
                <label className="block text-sm font-medium text-slate-600 mb-1.5">模板名称</label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="输入模板名称..."
                  className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-slate-200
                             focus:outline-none focus:ring-2 focus:ring-primary-300 focus:border-transparent
                             placeholder-slate-400 transition-all"
                  autoFocus
                />
              </div>
              <div className="flex-1 flex flex-col min-h-0">
                <label className="block text-sm font-medium text-slate-600 mb-1.5">模板内容（Markdown）</label>
                <textarea
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  className="flex-1 w-full resize-none border border-slate-200 rounded-xl p-3.5
                             font-mono text-sm leading-relaxed text-slate-700
                             focus:outline-none focus:ring-2 focus:ring-primary-300 focus:border-transparent
                             placeholder-slate-400 transition-all"
                  placeholder="输入 Markdown 内容..."
                  spellCheck={false}
                />
              </div>
              {error && (
                <div className="text-sm text-red-500 bg-red-50 px-3 py-2 rounded-lg">{error}</div>
              )}
            </div>
            <div className="flex justify-end gap-3 px-6 py-4 border-t border-slate-100 bg-slate-50/50 rounded-b-2xl">
              <button onClick={handleCancel} className="btn-secondary text-sm">取消</button>
              <button onClick={handleSave} disabled={loading} className="btn-primary text-sm disabled:opacity-50">
                {loading ? '保存中...' : '保存'}
              </button>
            </div>
          </div>
        ) : (
          /* Template List */
          <div className="flex-1 overflow-y-auto px-6 py-4">
            {error && (
              <div className="text-sm text-red-500 bg-red-50 px-3 py-2 rounded-lg mb-4">{error}</div>
            )}

            {templates.length === 0 ? (
              <div className="text-center py-10">
                <div className="w-16 h-16 mx-auto mb-4 rounded-xl bg-slate-50 flex items-center justify-center">
                  <svg className="w-8 h-8 text-slate-300" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
                      d="M19.5 14.25v-2.625a3.375 3.375 0 00-3.375-3.375h-1.5A1.125 1.125 0 0113.5 7.125v-1.5a3.375 3.375 0 00-3.375-3.375H8.25m0 12.75h7.5m-7.5 3H12M10.5 2.25H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 00-9-9z" />
                  </svg>
                </div>
                <p className="text-sm text-slate-400">还没有模板，创建一个吧</p>
              </div>
            ) : (
              <div className="space-y-2">
                {templates.map((tmpl) => (
                  <div
                    key={tmpl.id}
                    className="flex items-center justify-between px-4 py-3 rounded-xl border border-slate-200
                               hover:border-slate-300 transition-all group"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-8 h-8 rounded-lg bg-primary-50 flex items-center justify-center flex-shrink-0">
                        <svg className="w-4 h-4 text-primary-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                            d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                        </svg>
                      </div>
                      <span className="text-sm font-medium text-slate-700 truncate">{tmpl.name}</span>
                    </div>
                    <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-all">
                      <button
                        onClick={() => startEdit(tmpl)}
                        className="p-1.5 text-slate-400 hover:text-primary-500 rounded-md hover:bg-primary-50 transition-all"
                        title="编辑"
                      >
                        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                            d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                        </svg>
                      </button>
                      <button
                        onClick={() => setDeleteConfirm(tmpl.id)}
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
                ))}
              </div>
            )}

            {/* Delete confirmation */}
            {deleteConfirm && (
              <div className="mt-4 p-4 bg-red-50 rounded-xl border border-red-100">
                <p className="text-sm text-red-600 mb-3">确定要删除此模板吗？此操作不可撤销。</p>
                <div className="flex gap-2">
                  <button
                    onClick={() => handleDelete(templates.find((t) => t.id === deleteConfirm))}
                    className="px-3 py-1.5 text-xs font-medium bg-red-500 text-white rounded-lg hover:bg-red-600 transition-all"
                  >
                    确认删除
                  </button>
                  <button
                    onClick={() => setDeleteConfirm(null)}
                    className="px-3 py-1.5 text-xs font-medium bg-white text-slate-600 rounded-lg border border-slate-200 hover:bg-slate-50 transition-all"
                  >
                    取消
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Footer (list mode only) */}
        {!isEditing && (
          <div className="flex justify-end gap-3 px-6 py-4 border-t border-slate-100 bg-slate-50/50 rounded-b-2xl">
            <button onClick={onClose} className="btn-secondary text-sm">关闭</button>
            <button onClick={startCreate} className="btn-primary text-sm">新建模板</button>
          </div>
        )}
      </div>
    </div>
  );
}
