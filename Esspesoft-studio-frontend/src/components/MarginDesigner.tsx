import { useEffect, useState } from 'react';
import { Document, Page } from 'react-pdf';
import { useStudio } from '../store/useStudio';
import type { Box, PageKey } from '../lib/types';

const W = 320; // preview width in px = 210mm
const SCALE = W / 210;
const H = Math.round((297 * W) / 210);

type Edge = keyof Box;

const clamp = (v: number) => Math.min(120, Math.max(0, Math.round(v * 2) / 2));

export default function MarginDesigner() {
  const template = useStudio((s) => s.template);
  const margins = useStudio((s) => s.margins);
  const setMargin = useStudio((s) => s.setMargin);
  const copyFirstToRest = useStudio((s) => s.copyFirstToRest);

  const [which, setWhich] = useState<PageKey>('first');
  const [pages, setPages] = useState(1);
  const [imgUrl, setImgUrl] = useState<string | null>(null);

  const isPdf = template?.type === 'application/pdf';
  const m = margins[which];
  const pageNo = which === 'first' ? 1 : Math.min(2, pages);

  useEffect(() => {
    if (!template || isPdf) {
      setImgUrl(null);
      return;
    }
    const url = URL.createObjectURL(template);
    setImgUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [template, isPdf]);

  function startDrag(e: React.PointerEvent, edge: Edge) {
    e.preventDefault();
    const startX = e.clientX;
    const startY = e.clientY;
    const start = { ...margins[which] };

    const move = (ev: PointerEvent) => {
      const dx = (ev.clientX - startX) / SCALE;
      const dy = (ev.clientY - startY) / SCALE;
      const next = { ...start };
      if (edge === 'top') next.top = clamp(start.top + dy);
      if (edge === 'bottom') next.bottom = clamp(start.bottom - dy);
      if (edge === 'left') next.left = clamp(start.left + dx);
      if (edge === 'right') next.right = clamp(start.right - dx);
      setMargin(which, next);
    };
    const up = () => {
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', up);
    };
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', up);
  }

  const fields: { edge: Edge; label: string }[] = [
    { edge: 'top', label: 'Top' },
    { edge: 'bottom', label: 'Bottom' },
    { edge: 'left', label: 'Left' },
    { edge: 'right', label: 'Right' },
  ];

  return (
    <div className="space-y-3">
      <div className="flex gap-1 rounded-md bg-slate-200 p-1 text-xs font-medium">
        {(['first', 'rest'] as const).map((k) => (
          <button
            key={k}
            type="button"
            onClick={() => setWhich(k)}
            className={`flex-1 rounded px-2 py-1 ${
              which === k ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600'
            }`}
          >
            {k === 'first' ? 'First page' : 'Other pages'}
          </button>
        ))}
      </div>

      <div
        className="relative mx-auto select-none overflow-hidden rounded border border-slate-300 bg-white shadow-sm"
        style={{ width: W, height: H }}
      >
        {isPdf && template && (
          <Document
            file={template}
            loading={null}
            onLoadSuccess={({ numPages }) => setPages(numPages)}
          >
            <Page
              pageNumber={pageNo}
              width={W}
              renderTextLayer={false}
              renderAnnotationLayer={false}
            />
          </Document>
        )}
        {imgUrl && (
          <img
            src={imgUrl}
            alt=""
            draggable={false}
            className="absolute inset-0 h-full w-full object-fill"
          />
        )}

        <div
          className="absolute border-2 border-dashed border-indigo-500 bg-indigo-500/10"
          style={{
            left: m.left * SCALE,
            top: m.top * SCALE,
            right: m.right * SCALE,
            bottom: m.bottom * SCALE,
          }}
        >
          <div onPointerDown={(e) => startDrag(e, 'top')} className="absolute -top-2 left-0 right-0 h-4 cursor-ns-resize" />
          <div onPointerDown={(e) => startDrag(e, 'bottom')} className="absolute -bottom-2 left-0 right-0 h-4 cursor-ns-resize" />
          <div onPointerDown={(e) => startDrag(e, 'left')} className="absolute -left-2 top-0 bottom-0 w-4 cursor-ew-resize" />
          <div onPointerDown={(e) => startDrag(e, 'right')} className="absolute -right-2 top-0 bottom-0 w-4 cursor-ew-resize" />
        </div>
      </div>

      <div className="grid grid-cols-4 gap-2">
        {fields.map(({ edge, label }) => (
          <label key={edge} className="text-[11px] text-slate-600">
            {label} (mm)
            <input
              type="number"
              min={0}
              max={120}
              step={0.5}
              value={m[edge]}
              onChange={(e) =>
                setMargin(which, { ...m, [edge]: clamp(Number(e.target.value) || 0) })
              }
              className="mt-0.5 w-full rounded border border-slate-300 bg-white px-1.5 py-1 text-xs"
            />
          </label>
        ))}
      </div>

      {which === 'first' && (
        <button
          type="button"
          onClick={copyFirstToRest}
          className="w-full rounded-md border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
        >
          Use these margins for all pages
        </button>
      )}

      <p className="text-[11px] leading-snug text-slate-500">
        Tip: with a 2-page PDF template, page 1 is used for the first page and page 2 for every
        following page. A 1-page template repeats everywhere.
      </p>
    </div>
  );
}