import { useEffect } from 'react';

export default function useDocumentTitle(title, options = {}) {
  const { appName = 'VaPhim', prefix = '', suffix = '' } = options;

  useEffect(() => {
    if (!title && !prefix && !suffix) return;
    const parts = [];
    if (prefix) parts.push(prefix);
    if (title) parts.push(title);
    if (suffix || appName) parts.push(suffix || appName);
    document.title = parts.join(' | ');
    return () => {};
  }, [title, prefix, suffix, appName]);
}
