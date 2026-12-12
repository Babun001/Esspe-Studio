import { useState } from 'react';
import Editor from './components/Editor';
import PdfPreview from './components/PdfPreview';
import TemplatePanel from './components/TemplatePanel';
import UploadZone from './components/UploadZone';
import { renderPdf } from './lib/api';
import { useStudio } from './store/useStudio';

function safeName(name: string) {
  const cleaned = name.trim().replace(/[^\p{L}\p{N} ._-]/gu, '').replace(/\s+/g, '-');
  return cleaned || 'quotation';
}

export default function App() {
  const filename = useStudio((s) => s.filename);
  const setFilename = useStudio((s) => s.setFilename);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function download() {
    const { html, template, margins } = useStudio.getState();
    setBusy(true);
    setError(null);
    try {
      const blob = await renderPdf('generate', { html, template, margins, filename });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${safeName(filename)}.pdf`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 2000);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="flex h-full flex-col">
      <header className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 bg-white px-5 py-3">
        <h1 className="text-base font-semibold tracking-tight">Quotation Studio</h1>

        <div className="flex items-center gap-2">
          {error && <span className="max-w-xs truncate text-xs text-red-600">{error}</span>}
          <input
            value={filename}
            onChange={(e) => setFilename(e.target.value)}
            aria-label="File name"
            className="w-48 rounded-md border border-slate-300 px-2 py-1.5 text-sm"
          />
          <button
            type="button"
            onClick={() => void download()}
            disabled={busy}
            className="rounded-md bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-50"
          >
            {busy ? 'Generating…' : 'Download PDF'}
          </button>
        </div>
      </header>

      <main className="grid min-h-0 flex-1 gap-4 p-4 lg:grid-cols-[340px_minmax(0,1fr)_minmax(0,1fr)]">
        <aside className="min-h-0 space-y-6 overflow-y-auto pr-1">
          <UploadZone />
          <TemplatePanel />
        </aside>

        <section className="flex min-h-0 flex-col gap-2">
          <h2 className="text-sm font-semibold text-slate-700">3. Edit content</h2>
          <div className="min-h-0 flex-1">
            <Editor />
          </div>
        </section>

        <section className="flex min-h-0 flex-col gap-2">
          <h2 className="text-sm font-semibold text-slate-700">4. Preview</h2>
          <div className="min-h-0 flex-1">
            <PdfPreview />
          </div>
        </section>
      </main>
    </div>
  );
}