import { useEffect, useRef, useState } from 'react';
import Editor, { loader } from '@monaco-editor/react';
import * as monaco from 'monaco-editor';
import editorWorker from 'monaco-editor/esm/vs/editor/editor.worker?worker';
import { registerZplLanguage, ZPL_LANGUAGE_ID, ZPL_REFERENCE } from './zplLanguage';
import { useActiveProfile } from '../../store/profileStore';
import { useLabelStore } from '../../store/labelStore';
import { parseZpl } from '../../zpl/parser';

// Fully offline: bundle monaco locally instead of @monaco-editor/react's CDN default.
self.MonacoEnvironment = { getWorker: () => new editorWorker() };
loader.config({ monaco });

interface Props {
  zpl: string;
}

export default function ZplEditor({ zpl }: Props) {
  const profile = useActiveProfile();
  const setElements = useLabelStore((s) => s.setElements);
  const editorRef = useRef<monaco.editor.IStandaloneCodeEditor | null>(null);
  const suppressNextChange = useRef(false);
  const debounceTimer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const [showReference, setShowReference] = useState(false);
  const [parseError, setParseError] = useState(false);

  // Canvas → editor: push regenerated ZPL unless the user is typing in it.
  useEffect(() => {
    const editor = editorRef.current;
    if (!editor) return;
    if (editor.hasTextFocus()) return;
    if (editor.getValue() !== zpl) {
      suppressNextChange.current = true;
      editor.setValue(zpl);
      setParseError(false);
    }
  }, [zpl]);

  const handleChange = (value: string | undefined) => {
    if (suppressNextChange.current) {
      suppressNextChange.current = false;
      return;
    }
    if (value === undefined) return;
    clearTimeout(debounceTimer.current);
    debounceTimer.current = setTimeout(() => {
      const parsed = parseZpl(value, profile);
      if (parsed) {
        setParseError(false);
        setElements(parsed);
      } else {
        setParseError(true);
      }
    }, 350);
  };

  return (
    <div className="editor-pane">
      <div className="pane-header">
        <span>ZPL</span>
        {parseError && <span className="editor-warning">unparseable — canvas paused</span>}
        <div className="toolbar-spacer" />
        <button className="btn btn-small" onClick={() => setShowReference((v) => !v)}>
          {showReference ? 'Hide reference' : 'Reference'}
        </button>
      </div>
      <div className="editor-body">
        <Editor
          language={ZPL_LANGUAGE_ID}
          defaultValue={zpl}
          theme={matchMedia('(prefers-color-scheme: dark)').matches ? 'vs-dark' : 'vs'}
          beforeMount={registerZplLanguage}
          onMount={(editor) => {
            editorRef.current = editor;
          }}
          onChange={handleChange}
          options={{
            minimap: { enabled: false },
            fontSize: 12,
            lineNumbers: 'on',
            scrollBeyondLastLine: false,
            wordWrap: 'on',
            automaticLayout: true,
            renderLineHighlight: 'none',
          }}
        />
        {showReference && (
          <div className="zpl-reference">
            {ZPL_REFERENCE.map((r) => (
              <div key={r.cmd} className="zpl-ref-row">
                <code>{r.cmd}</code>
                <span>{r.desc}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
