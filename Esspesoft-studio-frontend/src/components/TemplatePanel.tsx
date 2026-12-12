import { useDropzone } from 'react-dropzone';
import { useStudio } from '../store/useStudio';
import MarginDesigner from './MarginDesigner';

export default function TemplatePanel() {
  const template = useStudio((s) => s.template);
  const setTemplate = useStudio((s) => s.setTemplate);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    accept: {
      'application/pdf': ['.pdf'],
      'image/png': ['.png'],
      'image/jpeg': ['.jpg', '.jpeg'],
    },
    maxFiles: 1,
    maxSize: 15 * 1024 * 1024,
    onDrop: (files) => {
      if (files[0]) setTemplate(files[0]);
    },
  });

  return (
    <section className="space-y-3">
      <h2 className="text-sm font-semibold text-slate-700">2. Template and margins</h2>

      {template ? (
        <div className="flex items-center justify-between gap-2 rounded-lg border border-slate-200 bg-white p-2 text-xs">
          <span className="truncate font-medium text-slate-700">{template.name}</span>
          <button
            type="button"
            onClick={() => setTemplate(null)}
            className="shrink-0 rounded border border-slate-300 px-2 py-1 text-slate-600 hover:bg-slate-50"
          >
            Remove
          </button>
        </div>
      ) : (
        <div
          {...getRootProps()}
          className={`cursor-pointer rounded-lg border-2 border-dashed px-4 py-5 text-center text-sm transition ${
            isDragActive
              ? 'border-indigo-500 bg-indigo-50'
              : 'border-slate-300 bg-white hover:border-slate-400'
          }`}
        >
          <input {...getInputProps()} />
          <p className="font-medium text-slate-700">Drop your letterhead / template</p>
          <p className="mt-1 text-xs text-slate-500">PDF, PNG or JPG (A4), max 15 MB</p>
        </div>
      )}

      <MarginDesigner />
    </section>
  );
}