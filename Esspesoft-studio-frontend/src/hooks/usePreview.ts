import { useEffect, useRef, useState } from 'react';
import { renderPdf } from '../lib/api';
import { useStudio } from '../store/useStudio';

export function usePreview() {
  const html = useStudio((s) => s.html);
  const template = useStudio((s) => s.template);
  const margins = useStudio((s) => s.margins);

  const [url, setUrl] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const lastUrl = useRef<string | null>(null);

  useEffect(() => {
    const ctrl = new AbortController();

    const timer = setTimeout(async () => {
      setLoading(true);
      setError(null);
      try {
        const blob = await renderPdf('preview', { html, template, margins }, ctrl.signal);
        if (lastUrl.current) URL.revokeObjectURL(lastUrl.current);
        lastUrl.current = URL.createObjectURL(blob);
        setUrl(lastUrl.current);
      } catch (e) {
        if ((e as Error).name !== 'AbortError') setError((e as Error).message);
      } finally {
        if (!ctrl.signal.aborted) setLoading(false);
      }
    }, 900);

    return () => {
      clearTimeout(timer);
      ctrl.abort();
    };
  }, [html, template, margins]);

  return { url, loading, error };
}