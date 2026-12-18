import { useEffect, useState } from 'react';
import { EditorContent, useEditor, useEditorState } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import { Box, Button, Dialog, DialogContent, DialogTitle, Divider, TextField, ToggleButton, Tooltip, Typography } from '@mui/material';
import { Bold, Heading2, Heading3, Italic, Link2, List, ListOrdered, Quote, Redo2, Strikethrough, Underline, Undo2 } from 'lucide-react';
import { headingFamily, radius, TOUCH, touchTarget } from '../../theme/theme';
import { DialogCloseButton } from '../../components/common/DialogCloseButton';

const TOOLS = [
  { label: 'Heading', Icon: Heading2, on: ['heading', { level: 2 }], run: (c) => c.toggleHeading({ level: 2 }) },
  { label: 'Small heading', Icon: Heading3, on: ['heading', { level: 3 }], run: (c) => c.toggleHeading({ level: 3 }) },
  null,
  { label: 'Bold', Icon: Bold, on: ['bold'], run: (c) => c.toggleBold() },
  { label: 'Italic', Icon: Italic, on: ['italic'], run: (c) => c.toggleItalic() },
  { label: 'Underline', Icon: Underline, on: ['underline'], run: (c) => c.toggleUnderline() },
  { label: 'Strikethrough', Icon: Strikethrough, on: ['strike'], run: (c) => c.toggleStrike() },
  null,
  { label: 'Bullet list', Icon: List, on: ['bulletList'], run: (c) => c.toggleBulletList() },
  { label: 'Numbered list', Icon: ListOrdered, on: ['orderedList'], run: (c) => c.toggleOrderedList() },
  { label: 'Quote', Icon: Quote, on: ['blockquote'], run: (c) => c.toggleBlockquote() },
];

/** Matches the website's article page. */
const articleStyle = {
  '& .article-text': { minHeight: 320, p: 2, outline: 'none', lineHeight: 1.7, overflowWrap: 'anywhere' },
  '& .article-text :is(h2, h3, h4)': { fontFamily: headingFamily, color: 'primary.dark', lineHeight: 1.3, m: '1.2em 0 0.5em' },
  '& .article-text p': { m: '0 0 1em' },
  '& .article-text :is(ul, ol)': { pl: '1.5em', m: '0 0 1em' },
  '& .article-text blockquote': { m: '0 0 1em', pl: '1em', borderLeft: '4px solid', borderColor: 'primary.light', color: 'text.secondary' },
  '& .article-text a': { color: 'primary.main', textDecoration: 'underline' },
  '& .article-text > :first-of-type:first-child': { mt: 0 },
};

const toolStyle = { border: 0, width: 34, height: 34, borderRadius: `${radius.md} !important`, [TOUCH]: touchTarget };

function Tool({ label, selected = false, disabled, onClick, children }) {
  return (
    <Tooltip title={label}>
      <span>
        {/* Keeps the text selected when a button is pressed. */}
        <ToggleButton value={label} size="small" aria-label={label} selected={selected} disabled={disabled} onMouseDown={(e) => e.preventDefault()} onClick={onClick} sx={toolStyle}>
          {children}
        </ToggleButton>
      </span>
    </Tooltip>
  );
}

function LinkDialog({ open, current, onSave, onClose }) {
  const [url, setUrl] = useState('');
  const [error, setError] = useState('');
  useEffect(() => {
    if (open) {
      setUrl(current);
      setError('');
    }
  }, [open, current]);
  const save = () => {
    const text = url.trim();
    if (!text) return onSave('');
    // Add https:// unless it is a full address or a page of this site.
    const address = /^(https?:\/\/|mailto:|tel:|\/)/i.test(text) ? text : `https://${text}`;
    if (!/^(https?:\/\/[^\s.]+\.\S+|mailto:\S+|tel:\S+|\/\S*)$/i.test(address)) return setError('Enter a web address, such as https://example.com');
    return onSave(address);
  };
  return (
    <Dialog open={open} onClose={onClose} maxWidth="xs" fullWidth aria-labelledby="link-title">
      <DialogTitle id="link-title" sx={{ pr: 7 }}>Link</DialogTitle>
      <DialogCloseButton onClose={onClose} />
      <DialogContent sx={{ display: 'grid', gap: 2, pt: '8px !important', pb: 2.5 }}>
        <TextField
          label="Web address"
          placeholder="https://"
          value={url}
          autoFocus
          onChange={(e) => setUrl(e.target.value)}
          error={Boolean(error)}
          helperText={error}
          onKeyDown={(e) => {
            if (e.key !== 'Enter') return;
            e.preventDefault();
            e.stopPropagation();
            save();
          }}
        />
        <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 1 }}>
          {current && <Button color="error" onClick={() => onSave('')}>Remove link</Button>}
          <Button variant="contained" onClick={save}>Save link</Button>
        </Box>
      </DialogContent>
    </Dialog>
  );
}

const extensions = [
  // Only formatting that the server keeps.
  StarterKit.configure({ heading: { levels: [2, 3, 4] }, link: { openOnClick: false, defaultProtocol: 'https' } }),
];

/** Read-only article, styled like the website. */
export function ArticleView({ value }) {
  const editor = useEditor({
    extensions,
    content: value,
    editable: false,
    editorProps: { attributes: { class: 'article-text', 'aria-label': 'Article text' } },
  }, [value]);
  return (
    <Box sx={{ ...articleStyle, '& .article-text': { ...articleStyle['& .article-text'], minHeight: 0, p: 0 } }}>
      <EditorContent editor={editor} />
    </Box>
  );
}

/** `value` is read only once. `onChange` gets HTML, or an empty string. */
export default function ArticleEditor({ value, onChange, disabled, error }) {
  const [linkOpen, setLinkOpen] = useState(false);
  const editor = useEditor({
    extensions,
    content: value,
    onUpdate: ({ editor: e }) => onChange(e.isEmpty ? '' : e.getHTML()),
    editorProps: { attributes: { class: 'article-text', 'aria-label': 'Article text', role: 'textbox', 'aria-multiline': 'true' } },
  });
  useEffect(() => {
    editor?.setEditable(!disabled, false);
  }, [editor, disabled]);

  const state = useEditorState({
    editor,
    selector: ({ editor: e }) => ({
      on: TOOLS.map((t) => Boolean(t && e?.isActive(...t.on))),
      link: e?.getAttributes('link').href ?? '',
      undo: Boolean(e?.can().undo()),
      redo: Boolean(e?.can().redo()),
      noSelection: Boolean(e?.state.selection.empty),
    }),
  });
  if (!editor) return null;

  const saveLink = (href) => {
    const chain = editor.chain().focus().extendMarkRange('link');
    if (href) chain.setLink({ href }).run();
    else chain.unsetLink().run();
    setLinkOpen(false);
  };

  return (
    <div>
      <Box sx={{ border: 1, borderColor: error ? 'error.main' : 'outline.main', borderRadius: radius.md, '&:focus-within': { borderColor: 'primary.main' }, ...articleStyle }}>
        <Box
          role="toolbar"
          aria-label="Formatting"
          sx={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 0.25, p: 0.5, borderBottom: 1, borderColor: 'divider', bgcolor: 'surface.subtle', borderRadius: `${radius.md} ${radius.md} 0 0`, position: 'sticky', top: { xs: 'calc(60px + var(--safe-top))', sm: 'calc(64px + var(--safe-top))' }, zIndex: 2 }}
        >
          {TOOLS.map((t, i) =>
            t ? (
              <Tool key={t.label} label={t.label} selected={state.on[i]} disabled={disabled} onClick={() => t.run(editor.chain().focus()).run()}><t.Icon size={18} /></Tool>
            ) : (
              <Divider key={i} orientation="vertical" flexItem sx={{ mx: 0.5, my: 0.75 }} />
            ),
          )}
          <Tool label={state.link || !state.noSelection ? 'Link' : 'Select some text to add a link'} selected={Boolean(state.link)} disabled={disabled || (state.noSelection && !state.link)} onClick={() => setLinkOpen(true)}><Link2 size={18} /></Tool>
          <Divider orientation="vertical" flexItem sx={{ mx: 0.5, my: 0.75 }} />
          <Tool label="Undo" disabled={disabled || !state.undo} onClick={() => editor.chain().focus().undo().run()}><Undo2 size={18} /></Tool>
          <Tool label="Redo" disabled={disabled || !state.redo} onClick={() => editor.chain().focus().redo().run()}><Redo2 size={18} /></Tool>
        </Box>
        <EditorContent editor={editor} />
      </Box>
      {error && <Typography variant="caption" color="error">{error.message}</Typography>}
      <LinkDialog open={linkOpen} current={state.link} onSave={saveLink} onClose={() => setLinkOpen(false)} />
    </div>
  );
}
