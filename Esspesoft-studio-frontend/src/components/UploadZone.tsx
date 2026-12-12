import { useState } from 'react';
import { useDropzone } from 'react-dropzone';
import { parseContent } from '../lib/api';
import { useStudio } from '../store/useStudio';

export default function UploadZone() {
  const loadContent = useStudio((s) => s.loadContent);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [warnings, setWarnings] = useState<string[]>([]);
  const [text, setText] = useState('');

  async function run(input: { file?: File; text?: string }) {
    setBusy(true);
    setError(null);
    setWarnings([]);
    try {
      const res = await parseContent(input);
      loadContent(res.html);
      setWarnings(res.warnings);
      if (input.text) setText('');
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    accept: {
      'application/pdf': ['.pdf'],
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document': ['.docx'],
      'text/plain': ['.txt'],
    },
    maxFiles: 1,
    maxSize: 10 * 1024 * 1024,
    disabled: busy,
    onDrop: (files) => {
      if (files[0]) void run({ file: files[0] });
    },
  });

  return (
    <section className="space-y-3">
      <h2 className="text-sm font-semibold text-slate-700">1. Add content</h2>

      <div
        {...getRootProps()}
        className={`cursor-pointer rounded-lg border-2 border-dashed px-4 py-6 text-center text-sm transition ${
          isDragActive
            ? 'border-indigo-500 bg-indigo-50'
            : 'border-slate-300 bg-white hover:border-slate-400'
        } ${busy ? 'opacity-60' : ''}`}
      >
        <input {...getInputProps()} />
        <p className="font-medium text-slate-700">
          {busy ? 'Reading file…' : 'Drop a PDF, Word (.docx) or .txt file'}
        </p>
        <p className="mt-1 text-xs text-slate-500">or click to browse (max 10 MB)</p>
      </div>

      <div className="space-y-2">
        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="…or paste plain text here"
          rows={4}
          className="w-full resize-y rounded-lg border border-slate-300 bg-white p-2 text-sm outline-none focus:border-indigo-500"
        />
        <button
          type="button"
          disabled={busy || !text.trim()}
          onClick={() => void run({ text })}
          className="w-full rounded-md bg-slate-800 px-3 py-2 text-sm font-medium text-white disabled:opacity-40"
        >
          Use pasted text
        </button>
      </div>

      {error && <p className="rounded-md bg-red-50 p-2 text-xs text-red-700">{error}</p>}
      {warnings.map((w) => (
        <p key={w} className="rounded-md bg-amber-50 p-2 text-xs text-amber-800">
          {w}
        </p>
      ))}
    </section>
  );
}