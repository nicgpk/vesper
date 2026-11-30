// SPDX-License-Identifier: MIT
import {useEffect, useId, useState} from 'react';
import {useLexicalComposerContext} from '@lexical/react/LexicalComposerContext';
import {Button} from '@astryxdesign/core/Button';
import {Switch} from '@astryxdesign/core/Switch';
import {CodeEditor} from '@astryxdesign/lab';
import './editor-study.css';
import {RichTextEditor, RichTextEditorAutoLinkPlugin, RichTextEditorToolbar, RichTextView} from '@astryxdesign/richtext';

const initialCode =
  'const collection = {\n  name: "Vesper",\n  isPublished: false,\n};';
export function CodeEditorPreview() {
  const [code, setCode] = useState(initialCode);
  const [readOnly, setReadOnly] = useState(false);
  return (
    <div className="demo-stack">
      <CodeEditor
        className="vesper-code-editor"
        label="Collection configuration"
        language="javascript"
        value={code}
        onChange={setCode}
        hasLineNumbers
        isReadOnly={readOnly}
        maxHeight={240}
      />
      <div className="demo-row">
        <Switch
          label="Read-only source"
          value={readOnly}
          onChange={setReadOnly}
        />
        <Button label="Reset source" onClick={() => setCode(initialCode)} />
      </div>
      <p className="demo-copy">
        Code isn’t run. Press Escape, then Tab to leave the editor.
      </p>
    </div>
  );
}

// Lexical's public serialized state shape: one paragraph and one text node.
const initialRichText = JSON.stringify({
  root: {
    children: [
      {
        children: [
          {
            detail: 0,
            format: 0,
            mode: 'normal',
            style: '',
            text: 'Review the collection, then share your notes.',
            type: 'text',
            version: 1,
          },
        ],
        direction: null,
        format: '',
        indent: 0,
        type: 'paragraph',
        version: 1,
        textFormat: 0,
        textStyle: '',
      },
    ],
    direction: null,
    format: '',
    indent: 0,
    type: 'root',
    version: 1,
  },
});
function ReadOnlyPreviewLabel() {
  const [editor] = useLexicalComposerContext();
  useEffect(
    () =>
      editor.registerRootListener(root => {
        root?.setAttribute('aria-label', 'Rendered collection notes');
      }),
    [editor],
  );
  return null;
}

export function RichTextPreview() {
  const previewID = useId();
  const [value, setValue] = useState(initialRichText);
  const [linkStatus, setLinkStatus] = useState(
    '',
  );
  return (
    <div className="demo-stack vesper-note-study">
      <RichTextEditor
        label="Collection notes"
        defaultValue={initialRichText}
        onChange={state => setValue(JSON.stringify(state.toJSON()))}
        toolbar={<RichTextEditorToolbar />}
        plugins={
          <RichTextEditorAutoLinkPlugin
            onChange={url =>
              setLinkStatus(
                url
                  ? 'Link added to your notes.'
                  : 'Auto-link removed.',
              )
            }
          />
        }
        maxLength={800}
      />
      <p className="demo-copy vesper-note-status" role="status">
        {linkStatus}
      </p>
      <section className="vesper-note-rendered" aria-labelledby={previewID}>
        <h4 className="demo-label" id={previewID}>Preview</h4>
      <RichTextView
        value={value}
        plugins={<ReadOnlyPreviewLabel />}
        errorFallback={
          <p className="demo-copy">The note could not be rendered.</p>
        }
        />
      </section>
    </div>
  );
}

