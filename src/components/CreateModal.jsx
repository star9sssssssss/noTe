import { useState, useEffect } from 'react';
import { api } from '../api';

export function CreateModal({ activeTab, onClose, onCreate, onManageTemplates }) {
  const [title, setTitle] = useState('');
  const [templates, setTemplates] = useState([]);
  const [selectedTemplate, setSelectedTemplate] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const isJournal = activeTab === 'journals';
  const today = new Date().toISOString().split('T')[0];

  useEffect(() => {
    api.listTemplates()
      .then(setTemplates)
      .catch(() => setTemplates([]));
  }, []);

  useEffect(() => {
    if (isJournal) {
      setTitle(today);
    }
  }, [isJournal, today]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!title.trim()) {
      setError('请输入标题');
      return;
    }

    setLoading(true);
    setError('');
    try {
      const data = { name: title.trim() };
      if (selectedTemplate) {
        data.templateId = selectedTemplate;
      }
      await onCreate(data);
    } catch (err) {
      setError(err.message);
      setLoading(false);
    }
  };

  const handleOverlayClick = (e) => {
    if (e.target === e.currentTarget) onClose();
  };

  return (
    <div
      className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-center justify-center"
      onClick={handleOverlayClick}
    >
      <div className="bg-white rounded-2xl shadow-2xl w-[480px] max-w-[90vw]">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100">
          <h2 className="text-lg font-semibold text-slate-800">
            新建{isJournal ? '日志' : '笔记'}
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

        {/* Body */}
        <form onSubmit={handleSubmit} className="px-6 py-5 space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-600 mb-1.5">
              {isJournal ? '标题（日期）' : '标题'}
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder={isJournal ? 'YYYY-MM-DD' : '输入笔记标题...'}
              className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-slate-200
                         focus:outline-none focus:ring-2 focus:ring-primary-300 focus:border-transparent
                         placeholder-slate-400 transition-all"
              autoFocus
            />
          </div>

          {templates.length > 0 && (
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-sm font-medium text-slate-600">
                  选择模板（可选）
                </label>
                <button
                  type="button"
                  onClick={onManageTemplates}
                  className="text-xs text-primary-500 hover:text-primary-600 font-medium"
                >
                  管理模板
                </button>
              </div>
              <div className="space-y-1.5 max-h-40 overflow-y-auto">
                <label
                  className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl border cursor-pointer transition-all ${
                    selectedTemplate === ''
                      ? 'border-primary-300 bg-primary-50/50 text-primary-700'
                      : 'border-slate-200 hover:border-slate-300 text-slate-600'
                  }`}
                >
                  <input
                    type="radio"
                    name="template"
                    value=""
                    checked={selectedTemplate === ''}
                    onChange={() => setSelectedTemplate('')}
                    className="text-primary-500 focus:ring-primary-400"
                  />
                  <span className="text-sm">无模板（空白文档）</span>
                </label>
                {templates.map((tmpl) => (
                  <label
                    key={tmpl.id}
                    className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl border cursor-pointer transition-all ${
                      selectedTemplate === tmpl.id
                        ? 'border-primary-300 bg-primary-50/50 text-primary-700'
                        : 'border-slate-200 hover:border-slate-300 text-slate-600'
                    }`}
                  >
                    <input
                      type="radio"
                      name="template"
                      value={tmpl.id}
                      checked={selectedTemplate === tmpl.id}
                      onChange={() => setSelectedTemplate(tmpl.id)}
                      className="text-primary-500 focus:ring-primary-400"
                    />
                    <span className="text-sm">{tmpl.name}</span>
                  </label>
                ))}
              </div>
            </div>
          )}

          {templates.length === 0 && (
            <div className="text-center py-2">
              <p className="text-xs text-slate-400 mb-1">暂无模板</p>
              <button
                type="button"
                onClick={onManageTemplates}
                className="text-xs text-primary-500 hover:text-primary-600 font-medium"
              >
                创建模板
              </button>
            </div>
          )}

          {error && (
            <div className="text-sm text-red-500 bg-red-50 px-3 py-2 rounded-lg">
              {error}
            </div>
          )}
        </form>

        {/* Footer */}
        <div className="flex justify-end gap-3 px-6 py-4 border-t border-slate-100 bg-slate-50/50 rounded-b-2xl">
          <button onClick={onClose} className="btn-secondary text-sm">
            取消
          </button>
          <button
            onClick={handleSubmit}
            disabled={loading}
            className="btn-primary text-sm disabled:opacity-50"
          >
            {loading ? '创建中...' : '创建'}
          </button>
        </div>
      </div>
    </div>
  );
}
