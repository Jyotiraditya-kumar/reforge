import React, { useState } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import remarkMath from 'remark-math';
import rehypeKatex from 'rehype-katex';
import rehypeHighlight from 'rehype-highlight'; 
import 'katex/dist/katex.min.css';
import 'highlight.js/styles/atom-one-dark.css'; 
import remarkBreaks from 'remark-breaks';
import rehypeRaw from 'rehype-raw';

const NoteEditor = ({ content, onChange,md_mode='preview', ...props }) => {
  const [mode, setMode] = useState(md_mode); 
  const writeDisabled= (props?.writeDisabled)?true:false

  return (
    <div className="flex flex-col w-full border border-slate-700 rounded-lg overflow-y-auto bg-slate-900 mb-2">
      {!writeDisabled &&(
      <div className="flex bg-slate-800 border-b border-slate-700 px-2 pt-2 gap-1">
        <button
          onClick={() => setMode('write')}
          className={`px-4 py-2 text-xs font-bold rounded-t-md transition-colors ${
            mode === 'write' ? 'bg-slate-900 text-indigo-400 border-x border-t border-slate-700' : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          WRITE
        </button>
        <button
          onClick={() => setMode('preview')}
          className={`px-4 py-2 text-xs font-bold rounded-t-md transition-colors ${
            mode === 'preview' ? 'bg-slate-900 text-indigo-400 border-x border-t border-slate-700' : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          PREVIEW
        </button>
      </div>)}

      <div className={`flex flex-col  p-1 overflow-y-auto`} style={{ height: props?.height||'400px' }}>
        {mode === 'write' ? (
          <textarea
            value={content}
            onChange={(e) => onChange(e.target.value)}
            className="w-full h-full rows-4 bg-transparent text-slate-200 font-mono text-sm outline-none  placeholder-slate-600"
            placeholder="### My Approach&#10;- Use a Two-Pointer technique&#10;- Watch out for edge cases like [0,0]"
            spellCheck="false"
          />
        ) : (
          <div className="prose prose-invert prose-sm max-w-none text-left">
  {content ? (
    <ReactMarkdown 
            remarkPlugins={[remarkMath,remarkBreaks,remarkGfm]} 
            rehypePlugins={[
              rehypeKatex, 
              rehypeRaw,
              [rehypeHighlight, { ignoreMissing: true }] 
            ]}
          >
            {content}
          </ReactMarkdown>
  ) : (
    <p className="text-slate-500 italic">Nothing to preview...</p>
  )}
</div>
        )}
      </div>
    </div>
  );
};

export default NoteEditor;