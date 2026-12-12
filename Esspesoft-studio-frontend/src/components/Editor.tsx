import { useEffect } from 'react';
import { EditorContent, useEditor, type Editor as TipTapEditor } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import Underline from '@tiptap/extension-underline';
import TextAlign from '@tiptap/extension-text-align';
import Table from '@tiptap/extension-table';
import TableRow from '@tiptap/extension-table-row';
import TableHeader from '@tiptap/extension-table-header';
import TableCell from '@tiptap/extension-table-cell';
import { useStudio } from '../store/useStudio';

function Btn(props: {
  label: string;
  title: string;
  onClick: () => void;
  active?: boolean;
}) {
  return (
    <button
      type="button"
      title={props.title}
      onMouseDown={(e) => e.preventDefault()}
      onClick={props.onClick}
      className={`rounded px-2 py-1 text-xs font-medium transition ${
        props.active
          ? 'bg-indigo-600 text-white'
          : 'bg-white text-slate-700 hover:bg-slate-100'
      } border border-slate-200`}
    >
      {props.label}
    </button>
  );
}

function Toolbar({ editor }: { editor: TipTapEditor }) {
  const c = () => editor.chain().focus();

  return (
    <div className="flex flex-wrap gap-1 border-b border-slate-200 bg-slate-50 p-2">
      <Btn label="B" title="Bold" active={editor.isActive('bold')} onClick={() => c().toggleBold().run()} />
      <Btn label="I" title="Italic" active={editor.isActive('italic')} onClick={() => c().toggleItalic().run()} />
      <Btn label="U" title="Underline" active={editor.isActive('underline')} onClick={() => c().toggleUnderline().run()} />
      <span className="mx-1 w-px bg-slate-200" />
      <Btn label="H1" title="Heading 1" active={editor.isActive('heading', { level: 1 })} onClick={() => c().toggleHeading({ level: 1 }).run()} />
      <Btn label="H2" title="Heading 2" active={editor.isActive('heading', { level: 2 })} onClick={() => c().toggleHeading({ level: 2 }).run()} />
      <Btn label="H3" title="Heading 3" active={editor.isActive('heading', { level: 3 })} onClick={() => c().toggleHeading({ level: 3 }).run()} />
      <span className="mx-1 w-px bg-slate-200" />
      <Btn label="• List" title="Bullet list" active={editor.isActive('bulletList')} onClick={() => c().toggleBulletList().run()} />
      <Btn label="1. List" title="Numbered list" active={editor.isActive('orderedList')} onClick={() => c().toggleOrderedList().run()} />
      <span className="mx-1 w-px bg-slate-200" />
      <Btn label="Left" title="Align left" active={editor.isActive({ textAlign: 'left' })} onClick={() => c().setTextAlign('left').run()} />
      <Btn label="Center" title="Align center" active={editor.isActive({ textAlign: 'center' })} onClick={() => c().setTextAlign('center').run()} />
      <Btn label="Right" title="Align right" active={editor.isActive({ textAlign: 'right' })} onClick={() => c().setTextAlign('right').run()} />
      <span className="mx-1 w-px bg-slate-200" />
      <Btn label="Table" title="Insert table" onClick={() => c().insertTable({ rows: 3, cols: 3, withHeaderRow: true }).run()} />
      <Btn label="Line" title="Horizontal line" onClick={() => c().setHorizontalRule().run()} />
      <Btn label="Undo" title="Undo" onClick={() => c().undo().run()} />
      <Btn label="Redo" title="Redo" onClick={() => c().redo().run()} />

      {editor.isActive('table') && (
        <div className="mt-1 flex w-full flex-wrap gap-1 border-t border-slate-200 pt-2">
          <Btn label="+ Row" title="Add row below" onClick={() => c().addRowAfter().run()} />
          <Btn label="+ Column" title="Add column right" onClick={() => c().addColumnAfter().run()} />
          <Btn label="− Row" title="Delete row" onClick={() => c().deleteRow().run()} />
          <Btn label="− Column" title="Delete column" onClick={() => c().deleteColumn().run()} />
          <Btn label="Header row" title="Toggle header row" onClick={() => c().toggleHeaderRow().run()} />
          <Btn label="Delete table" title="Delete table" onClick={() => c().deleteTable().run()} />
        </div>
      )}
    </div>
  );
}

export default function Editor() {
  const setHtml = useStudio((s) => s.setHtml);
  const incoming = useStudio((s) => s.incoming);

  const editor = useEditor({
    extensions: [
      StarterKit,
      Underline,
      TextAlign.configure({ types: ['heading', 'paragraph'] }),
      Table.configure({ resizable: false }),
      TableRow,
      TableHeader,
      TableCell,
    ],
    content: useStudio.getState().html,
    onUpdate: ({ editor }) => setHtml(editor.getHTML()),
  });

  // When a file is parsed, push the new HTML into the editor
  useEffect(() => {
    if (editor && incoming.v > 0) {
      editor.commands.setContent(incoming.html, true);
    }
  }, [editor, incoming]);

  return (
    <div className="flex h-full flex-col overflow-hidden rounded-lg border border-slate-200 bg-white">
      {editor && <Toolbar editor={editor} />}
      <div className="min-h-0 flex-1 overflow-y-auto">
        <EditorContent editor={editor} className="h-full" />
      </div>
    </div>
  );
}