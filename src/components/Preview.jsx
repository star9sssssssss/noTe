import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';

export function Preview({ content }) {
  return (
    <div className="h-full flex flex-col bg-white">
      <div className="px-4 py-1.5 bg-slate-50/50 border-b border-slate-100 flex items-center">
        <span className="text-[11px] text-slate-400 font-medium uppercase tracking-wider">
          预览
        </span>
      </div>
      <div className="flex-1 overflow-y-auto px-8 py-6 markdown-preview">
        {content ? (
          <ReactMarkdown remarkPlugins={[remarkGfm]}>
            {content}
          </ReactMarkdown>
        ) : (
          <div className="flex items-center justify-center h-full text-slate-300 text-sm">
            在编辑器中输入内容以预览
          </div>
        )}
      </div>
    </div>
  );
}
