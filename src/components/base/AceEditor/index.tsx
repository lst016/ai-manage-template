import AceEditor from 'react-ace'
import { config as aceConfig } from 'ace-builds'

// Satisfy Ace's dynamic loader so modes/themes resolve (we already import them statically).
aceConfig.set('basePath', 'https://cdn.jsdelivr.net/npm/ace-builds@1.43.6/src-noconflict')

// import 'ace-builds/src-noconflict/mode-sql';
// import 'ace-builds/src-noconflict/mode-javascript';
// import 'ace-builds/src-noconflict/mode-xml';
// import 'ace-builds/src-noconflict/mode-java';
// import 'ace-builds/src-noconflict/mode-markdown';
import 'ace-builds/esm-resolver';


import 'ace-builds/src-noconflict/theme-github'
import 'ace-builds/src-noconflict/theme-monokai';
import 'ace-builds/src-noconflict/theme-github_dark';

import 'ace-builds/src-noconflict/ext-language_tools'


type AceEditorMode = 'sql' | 'javascript' | 'xml' | 'java' | 'markdown' | 'json' | 'csharp' | 'python'
type AceEditorTheme = 'github' | 'monokai' | 'github_dark'

export interface AceEditorAttrs {
  mode?: AceEditorMode
  theme?: AceEditorTheme,
  style?: React.CSSProperties,
  className?: string,
  name?: string,
  readonly?: boolean,
  showLineNumbers?: boolean,
  highlightActiveLine?: boolean,
  width?: string,
  height?: string,
  fontSize?: number,
}

interface BaseAceEditorProps {
  value?: string
  onChange?: (value: string | null) => void
  attrs?: AceEditorAttrs
}

const defaultAttrs: AceEditorAttrs = {
  mode: 'sql',
  theme: 'monokai',
  style: {},
  className: '',
  name: 'UNIQUE_ID_OF_DIV',
  readonly: false,
  showLineNumbers: true,
  highlightActiveLine: true,
  width: '100%',
  height: '300px',
  fontSize: 14,
}

function BaseAceEditor({ value = '', onChange, attrs }: BaseAceEditorProps) {
  const mergedAttrs = { ...defaultAttrs, ...attrs }

  return (
    <AceEditor
      {...mergedAttrs}
      value={value}
      onChange={(v) => onChange?.(v ?? null)}
      width={mergedAttrs.width ?? '100%'}
      height={mergedAttrs.height ?? '100%'}
      editorProps={{ $blockScrolling: true }}
      setOptions={{
        enableBasicAutocompletion: true,
        enableLiveAutocompletion: true,
        enableSnippets: true,
      }}
    />
  )
}

BaseAceEditor.defaultValue = ''
BaseAceEditor.initColSpan = () => ({ xs: 24, sm: 24, md: 12, lg: 8, xl: 8, xxl: 8 })
export default BaseAceEditor