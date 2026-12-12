import { useEffect, useRef, useState } from 'react';
import { Document, Page } from 'react-pdf';
import { usePreview } from '../hooks/usePreview';

export default function PdfPreview() {
  const { url, loading, error } = usePreview();
  const box = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(520);
  const [pages, setPages] = useState(0);

  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const ro = new ResizeObserver(([entry]) => {
      setWidth(Math.max(280, Math.floor(entry.contentRect.width - 32)));
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  return (
    <div className="relative flex h-full flex-col overflow-hidden rounded-lg border border-slate-200 bg-slate-200">
      <div className="flex items-center justify-between bg-slate-50 px-3 py-2 text-xs text-slate-600">
        <span className="font-medium">
          Live preview{pages ? ` · ${pages} page${pages > 1 ? 's' : ''}` : ''}
        </span>
        <span>{loading ? 'Updating…' : 'Up to date'}</span>
      </div>

      {error && <div className="bg-red-50 px-3 py-2 text-xs text-red-700">{error}</div>}

      <div ref={box} className="min-h-0 flex-1 overflow-y-auto p-4">
        {url ? (
          <div className={`transition-opacity ${loading ? 'opacity-60' : ''}`}>
            <Document
              file={url}
              loading={<p className="text-center text-xs text-slate-500">Loading preview…</p>}
              onLoadSuccess={({ numPages }) => setPages(numPages)}
            >
              {Array.from({ length: Math.max(pages, 1) }, (_, i) => (
                <div key={i} className="mb-4 shadow-md">
                  <Page
                    pageNumber={i + 1}
                    width={width}
                    renderTextLayer={false}
                    renderAnnotationLayer={false}
                  />
                </div>
              ))}
            </Document>
          </div>
        ) : (
          <p className="pt-10 text-center text-xs text-slate-500">
            {loading ? 'Rendering preview…' : 'Preview will appear here'}
          </p>
        )}
      </div>
    </div>
  );
}