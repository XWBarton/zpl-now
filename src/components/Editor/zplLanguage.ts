import type * as Monaco from 'monaco-editor';

export const ZPL_LANGUAGE_ID = 'zpl';

/** Common ZPL commands shown in the collapsible reference panel. */
export const ZPL_REFERENCE: { cmd: string; desc: string }[] = [
  { cmd: '^XA', desc: 'Start of label format' },
  { cmd: '^XZ', desc: 'End of label format' },
  { cmd: '^FO', desc: 'Field origin: x,y in dots from top-left' },
  { cmd: '^FT', desc: 'Field typeset: x,y at baseline' },
  { cmd: '^FD', desc: 'Field data (text / barcode content)' },
  { cmd: '^FS', desc: 'Field separator (ends a field)' },
  { cmd: '^A0', desc: 'Scalable font: orientation,height,width (dots)' },
  { cmd: '^BY', desc: 'Barcode defaults: module width,ratio,height' },
  { cmd: '^BC', desc: 'Code 128: orientation,height,line,lineAbove,check' },
  { cmd: '^B3', desc: 'Code 39: orientation,check,height,line,lineAbove' },
  { cmd: '^BQ', desc: 'QR code: orientation,model,magnification' },
  { cmd: '^BX', desc: 'Data Matrix: orientation,module height,quality' },
  { cmd: '^GB', desc: 'Graphic box: width,height,border thickness' },
  { cmd: '^PW', desc: 'Print width in dots' },
  { cmd: '^LL', desc: 'Label length in dots' },
  { cmd: '^LH', desc: 'Label home: shifts all field origins' },
  { cmd: '^CI', desc: 'Character set (28 = UTF-8)' },
  { cmd: '^FR', desc: 'Field reverse print (invert)' },
];

/** Register ZPL as a Monaco language with basic token rules. */
export function registerZplLanguage(monaco: typeof Monaco) {
  if (monaco.languages.getLanguages().some((l) => l.id === ZPL_LANGUAGE_ID)) return;

  monaco.languages.register({ id: ZPL_LANGUAGE_ID });

  monaco.languages.setMonarchTokensProvider(ZPL_LANGUAGE_ID, {
    ignoreCase: false,
    tokenizer: {
      root: [
        [/\^XA|\^XZ/, 'keyword.control'],
        [/\^FD/, { token: 'keyword', next: '@fieldData' }],
        [/\^(?:FO|FT|FS|LH|PW|LL|CI)/, 'keyword'],
        [/\^A[0-9A-Z@]/, 'type'],
        [/\^B[A-Z0-9]/, 'type.barcode'],
        [/\^G[BCDE]/, 'type'],
        [/\^[A-Z][A-Z0-9@]?/, 'keyword.other'],
        [/~[A-Z]{2}/, 'keyword.other'],
        [/\d+/, 'number'],
        [/[NRIB](?=,|$)/, 'constant'],
        [/,/, 'delimiter'],
      ],
      fieldData: [
        [/[^^~]+/, 'string'],
        [/(?=\^)/, { token: '', next: '@pop' }],
      ],
    },
  });

  monaco.languages.registerCompletionItemProvider(ZPL_LANGUAGE_ID, {
    triggerCharacters: ['^'],
    provideCompletionItems: (model, position) => {
      const word = model.getWordUntilPosition(position);
      const range = {
        startLineNumber: position.lineNumber,
        endLineNumber: position.lineNumber,
        startColumn: word.startColumn,
        endColumn: word.endColumn,
      };
      return {
        suggestions: ZPL_REFERENCE.map((r) => ({
          label: r.cmd,
          kind: monaco.languages.CompletionItemKind.Keyword,
          documentation: r.desc,
          insertText: r.cmd.slice(1),
          range,
        })),
      };
    },
  });
}
