import { forwardRef, useCallback } from 'react';

export const Editor = forwardRef(function Editor({ content, onChange, onImagePaste }, ref) {
  const handlePaste = useCallback(async (e) => {
    const items = e.clipboardData?.items;
    if (!items) return;

    for (const item of items) {
      if (item.type.startsWith('image/')) {
        e.preventDefault();
        const blob = item.getAsFile();
        if (!blob) continue;

        const reader = new FileReader();
        reader.onload = async () => {
          const base64 = reader.result;
          const mdSyntax = await onImagePaste(base64, blob.name || 'paste.png');
          if (mdSyntax && ref?.current) {
            const textarea = ref.current;
            const start = textarea.selectionStart;
            const end = textarea.selectionEnd;
            const newContent =
              content.slice(0, start) + '\n' + mdSyntax + '\n' + content.slice(end);
            onChange(newContent);
            // Move cursor after inserted image
            const newPos = start + mdSyntax.length + 2;
            requestAnimationFrame(() => {
              textarea.setSelectionRange(newPos, newPos);
              textarea.focus();
            });
          }
        };
        reader.readAsDataURL(blob);
        return;
      }
    }
  }, [content, onChange, onImagePaste, ref]);

  return (
    <div className="h-full flex flex-col bg-white">
      <div className="px-4 py-1.5 bg-slate-50/50 border-b border-slate-100 flex items-center">
        <span className="text-[11px] text-slate-400 font-medium uppercase tracking-wider">
          Markdown
        </span>
      </div>
      <textarea
        ref={ref}
        value={content}
        onChange={(e) => onChange(e.target.value)}
        onPaste={handlePaste}
        className="editor-textarea"
        placeholder="开始书写..."
        spellCheck={false}
      />
    </div>
  );
});
