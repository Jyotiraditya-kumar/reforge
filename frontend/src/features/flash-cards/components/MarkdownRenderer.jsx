import ReactMarkdown from 'react-markdown';
import remarkMath from 'remark-math';
import rehypeKatex from 'rehype-katex';
import rehypeHighlight from 'rehype-highlight'; 
import 'katex/dist/katex.min.css';
import 'highlight.js/styles/atom-one-dark.css'; 
import remarkBreaks from 'remark-breaks';
import remarkGfm from 'remark-gfm';
import rehypeRaw from 'rehype-raw';

export default function MarkdownRenderer({ content }) {
  return (
    <div className="prose prose-invert max-w-none w-full">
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
    </div>
  );
}