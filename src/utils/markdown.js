import MarkdownIt from 'markdown-it';
import hljs from 'highlight.js';
import mermaid from 'mermaid';
import 'katex/dist/katex.min.css';
import 'highlight.js/styles/monokai.css';
import MarkdownItMermaid from 'markdown-it-plugin-mermaid';

mermaid.initialize({ startOnLoad: true });

const mdi = new MarkdownIt({
  html: true,
  xhtmlOut: true,
  breaks: true,
  langPrefix: 'language-',
  linkify: true,
  typographer: true,
  quotes: '“”‘’',
  highlight: (str, lang) => {
    if (lang && hljs.getLanguage(lang)) {
      try {
        return `<pre class="hljs" style='padding:3px'><code>${hljs.highlight(str, { language: lang, ignoreIllegals: true }).value}</code></pre>`;
      } catch (__) {}
    }
    return `<pre class="hljs" style='padding:3px'><code>${mdi.utils.escapeHtml(str)}</code></pre>`;
  },
})
.use(MarkdownItMermaid)

export default mdi;