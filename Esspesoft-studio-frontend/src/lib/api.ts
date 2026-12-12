import type { Margins } from './types';

const BASE = import.meta.env.VITE_API_BASE ?? '/api';

async function errorMessage(res: Response): Promise<string> {
  try {
    const data = await res.json();
    if (data?.message) return String(data.message);
  } catch {
    /* not JSON */
  }
  return `Request failed (${res.status})`;
}

export async function parseContent(input: { file?: File; text?: string }) {
  const body = new FormData();
  if (input.file) body.append('file', input.file);
  if (input.text) body.append('text', input.text);

  const res = await fetch(`${BASE}/parse`, {
    method: 'POST',
    body,
    headers: { Accept: 'application/json' },
  });
  if (!res.ok) throw new Error(await errorMessage(res));

  return (await res.json()) as { html: string; source: string; warnings: string[] };
}

export interface RenderParams {
  html: string;
  template: File | null;
  margins: Margins;
  filename?: string;
}

export async function renderPdf(
  kind: 'preview' | 'generate',
  params: RenderParams,
  signal?: AbortSignal,
): Promise<Blob> {
  const body = new FormData();
  body.append('html', params.html);
  body.append('margins', JSON.stringify(params.margins));
  if (params.template) body.append('template', params.template);
  if (params.filename) body.append('filename', params.filename);

  const res = await fetch(`${BASE}/${kind}`, {
    method: 'POST',
    body,
    signal,
    headers: { Accept: 'application/json' },
  });
  if (!res.ok) throw new Error(await errorMessage(res));

  return res.blob();
}