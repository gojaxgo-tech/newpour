function escapeHtml(value: string) {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

export function renderMarkdown(markdown: string) {
  return markdown
    .split(/\n{2,}/)
    .map((block) => {
      const text = escapeHtml(block.trim());
      if (!text) return '';
      if (text.startsWith('### ')) return `<h3>${text.slice(4)}</h3>`;
      if (text.startsWith('## ')) return `<h2>${text.slice(3)}</h2>`;
      if (text.startsWith('&gt; ')) return `<blockquote>${text.slice(5)}</blockquote>`;
      return `<p>${text.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')}</p>`;
    })
    .join('');
}
