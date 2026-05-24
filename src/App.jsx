import { useState, useEffect, useCallback, useRef } from 'react';
import { api } from './api';
import { Sidebar } from './components/Sidebar';
import { Toolbar } from './components/Toolbar';
import { Editor } from './components/Editor';
import { Preview } from './components/Preview';
import { CreateModal } from './components/CreateModal';
import { TemplateModal } from './components/TemplateModal';
import { useDebounce } from './hooks/useDebounce';

export default function App() {
  const [activeTab, setActiveTab] = useState('journals');
  const [files, setFiles] = useState([]);
  const [selectedFile, setSelectedFile] = useState(null);
  const [fileContent, setFileContent] = useState('');
  const [rawContent, setRawContent] = useState('');
  const [viewMode, setViewMode] = useState('split');
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showTemplateModal, setShowTemplateModal] = useState(false);
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const editorRef = useRef(null);

  const loadFiles = useCallback(async () => {
    try {
      setError(null);
      const listFn = activeTab === 'journals' ? api.listJournals : api.listNotes;
      const data = await listFn();
      setFiles(data);
    } catch (err) {
      setError('加载文件列表失败：' + err.message);
    }
  }, [activeTab]);

  useEffect(() => {
    let cancelled = false;

    const init = async () => {
      setSelectedFile(null);
      setFileContent('');
      setRawContent('');

      try {
        const listFn = activeTab === 'journals' ? api.listJournals : api.listNotes;
        const data = await listFn();
        if (cancelled) return;
        setFiles(data);

        if (data.length > 0) {
          const getFn = activeTab === 'journals' ? api.getJournal : api.getNote;
          const fileData = await getFn(data[0].name);
          if (cancelled) return;
          setSelectedFile(data[0].name);
          setFileContent(fileData.content);
          setRawContent(fileData.raw);
        }
      } catch (err) {
        if (!cancelled) setError('加载文件列表失败：' + err.message);
      }
    };

    init();
    return () => { cancelled = true; };
  }, [activeTab]);

  const loadFile = useCallback(async (name) => {
    try {
      setLoading(true);
      setError(null);
      const getFn = activeTab === 'journals' ? api.getJournal : api.getNote;
      const data = await getFn(name);
      setSelectedFile(name);
      setFileContent(data.content);
      setRawContent(data.raw);
    } catch (err) {
      setError('加载文件失败：' + err.message);
    } finally {
      setLoading(false);
    }
  }, [activeTab]);

  const saveFile = useCallback(async (content) => {
    if (!selectedFile) return;
    try {
      setSaving(true);
      const updateFn = activeTab === 'journals' ? api.updateJournal : api.updateNote;
      await updateFn(selectedFile, content);
      setRawContent(content);
    } catch (err) {
      setError('保存失败：' + err.message);
    } finally {
      setSaving(false);
    }
  }, [selectedFile, activeTab]);

  const debouncedSave = useDebounce(saveFile, 800);

  const handleContentChange = useCallback((newContent) => {
    setFileContent(newContent);
    debouncedSave(newContent);
  }, [debouncedSave]);

  const handleCreate = async (data) => {
    try {
      setError(null);
      const createFn = activeTab === 'journals' ? api.createJournal : api.createNote;

      if (data.templateId) {
        const tmpl = await api.getTemplate(data.templateId);
        data.template = tmpl.content;
      }

      const result = await createFn(data);
      await loadFiles();
      setSelectedFile(result.name || data.name);
      setFileContent(result.content || '');
      setRawContent(result.raw || '');
      setShowCreateModal(false);
    } catch (err) {
      throw err;
    }
  };

  const handleDelete = async () => {
    if (!selectedFile) return;
    if (!confirm(`确定要删除"${selectedFile}"吗？文件将移至回收站。`)) return;

    try {
      setError(null);
      const deleteFn = activeTab === 'journals' ? api.deleteJournal : api.deleteNote;
      await deleteFn(selectedFile);
      setSelectedFile(null);
      setFileContent('');
      setRawContent('');
      await loadFiles();
    } catch (err) {
      setError('删除失败：' + err.message);
    }
  };

  const handleImagePaste = async (base64Data, filename) => {
    try {
      const result = await api.uploadImage(base64Data, filename);
      const mdImage = `![${result.fileName}](${result.relativePath})`;
      return mdImage;
    } catch (err) {
      setError('上传图片失败：' + err.message);
      return null;
    }
  };

  useEffect(() => {
    const handler = (e) => {
      const tag = e.target.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;

      if (e.ctrlKey && e.key === 'n') {
        e.preventDefault();
        setShowCreateModal(true);
      } else if (e.ctrlKey && e.key === 'd') {
        e.preventDefault();
        handleDelete();
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [selectedFile, activeTab]);

  return (
    <div className="h-full flex bg-white">
      {/* Sidebar */}
      <Sidebar
        activeTab={activeTab}
        onTabChange={setActiveTab}
        files={files}
        selectedFile={selectedFile}
        onSelectFile={loadFile}
        onCreateClick={() => setShowCreateModal(true)}
        onDelete={handleDelete}
        onManageTemplates={() => setShowTemplateModal(true)}
      />

      {/* Main content */}
      <div className="flex-1 flex flex-col min-w-0">
        <Toolbar
          activeTab={activeTab}
          selectedFile={selectedFile}
          selectedCreated={files.find(f => f.name === selectedFile)?.created}
          selectedModified={files.find(f => f.name === selectedFile)?.modified}
          viewMode={viewMode}
          onViewModeChange={setViewMode}
          onDelete={handleDelete}
          saving={saving}
          error={error}
          onDismissError={() => setError(null)}
        />

        {!selectedFile ? (
          <div className="flex-1 flex items-center justify-center bg-slate-50">
            <div className="text-center">
              <div className="w-20 h-20 mx-auto mb-6 rounded-2xl bg-primary-50 flex items-center justify-center">
                <svg className="w-10 h-10 text-primary-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
                    d="M19.5 14.25v-2.625a3.375 3.375 0 00-3.375-3.375h-1.5A1.125 1.125 0 0113.5 7.125v-1.5a3.375 3.375 0 00-3.375-3.375H8.25m0 12.75h7.5m-7.5 3H12M10.5 2.25H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 00-9-9z" />
                </svg>
              </div>
              <h3 className="text-lg font-semibold text-slate-700 mb-2">
                {activeTab === 'journals' ? '开始写日志' : '开始写笔记'}
              </h3>
              <p className="text-slate-400 text-sm mb-6">
                从左侧选择文件，或创建新的{activeTab === 'journals' ? '日志' : '笔记'}
              </p>
              <button onClick={() => setShowCreateModal(true)} className="btn-primary">
                新建{activeTab === 'journals' ? '日志' : '笔记'}
              </button>
            </div>
          </div>
        ) : loading ? (
          <div className="flex-1 flex items-center justify-center bg-slate-50">
            <div className="flex items-center gap-3 text-slate-400">
              <svg className="animate-spin w-5 h-5" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
              </svg>
              加载中...
            </div>
          </div>
        ) : (
          <div className="flex-1 flex min-h-0">
            {(viewMode === 'edit' || viewMode === 'split') && (
              <div className={viewMode === 'split' ? 'w-1/2 border-r border-slate-200' : 'w-full'}>
                <Editor
                  ref={editorRef}
                  content={fileContent}
                  onChange={handleContentChange}
                  onImagePaste={handleImagePaste}
                />
              </div>
            )}

            {(viewMode === 'preview' || viewMode === 'split') && (
              <div className={viewMode === 'split' ? 'w-1/2' : 'w-full'}>
                <Preview content={rawContent} />
              </div>
            )}
          </div>
        )}
      </div>

      {showCreateModal && (
        <CreateModal
          key={activeTab}
          activeTab={activeTab}
          onClose={() => setShowCreateModal(false)}
          onCreate={handleCreate}
          onManageTemplates={() => {
            setShowCreateModal(false);
            setShowTemplateModal(true);
          }}
        />
      )}

      {showTemplateModal && (
        <TemplateModal
          onClose={() => setShowTemplateModal(false)}
        />
      )}
    </div>
  );
}
