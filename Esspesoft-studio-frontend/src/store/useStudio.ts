import { create } from 'zustand';
import type { Box, Margins, PageKey } from '../lib/types';

const INITIAL_HTML =
  '<h1>Quotation</h1><p>Paste or upload your content, or start typing here.</p>';

interface StudioState {
  html: string;
  incoming: { html: string; v: number };
  template: File | null;
  margins: Margins;
  filename: string;

  setHtml: (html: string) => void;
  loadContent: (html: string) => void;
  setTemplate: (file: File | null) => void;
  setMargin: (page: PageKey, box: Box) => void;
  copyFirstToRest: () => void;
  setFilename: (name: string) => void;
}

export const useStudio = create<StudioState>((set) => ({
  html: INITIAL_HTML,
  incoming: { html: INITIAL_HTML, v: 0 },
  template: null,
  margins: {
    first: { top: 55, right: 18, bottom: 30, left: 18 },
    rest: { top: 40, right: 18, bottom: 30, left: 18 },
  },
  filename: 'quotation',

  setHtml: (html) => set({ html }),
  loadContent: (html) =>
    set((s) => ({ html, incoming: { html, v: s.incoming.v + 1 } })),
  setTemplate: (template) => set({ template }),
  setMargin: (page, box) =>
    set((s) => ({ margins: { ...s.margins, [page]: box } })),
  copyFirstToRest: () =>
    set((s) => ({ margins: { ...s.margins, rest: { ...s.margins.first } } })),
  setFilename: (filename) => set({ filename }),
}));