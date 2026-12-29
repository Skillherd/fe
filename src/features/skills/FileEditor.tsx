import { useEffect, useState } from 'react'
import Icon from '../../components/Icon.tsx'
import ExplorerPath from './ExplorerPath.tsx'
import type { TextFile } from './entries.ts'

type FileEditorProps = {
  file: TextFile
  path: string[]
  onSave: (file: TextFile) => void
  onCancel: () => void
}

function FileEditor({ file, path, onSave, onCancel }: FileEditorProps) {
  const [text, setText] = useState(typeof file.content === 'string' ? file.content : null)
  const [error, setError] = useState(false)

  useEffect(() => {
    if (typeof file.content === 'string') return
    let active = true
    file.content.text().then(
      (content) => {
        if (active) setText(content)
      },
      () => {
        if (active) setError(true)
      },
    )
    return () => {
      active = false
    }
  }, [file.content])

  return (
    <div className="explorer-body">
      <div className="explorer-toolbar">
        <Icon name="file" />
        <ExplorerPath path={[...path, file.name]} />
        <button className="action" onClick={onCancel}>취소</button>
        <button
          className="action primary"
          disabled={text === null}
          onClick={() => {
            if (text !== null) onSave({ ...file, content: text, modified: Date.now() })
          }}
        >
          저장
        </button>
      </div>
      <textarea
        className="file-content"
        aria-label={`${file.name} 내용`}
        placeholder="파일 내용을 입력하세요."
        spellCheck={false}
        value={text ?? ''}
        disabled={text === null}
        onChange={(event) => setText(event.target.value)}
      />
      <p className="explorer-note" role="status">
        {error ? '파일을 읽을 수 없습니다.' : text === null ? '불러오는 중' : '변경 사항은 이번 세션에만 저장됩니다.'}
      </p>
    </div>
  )
}

export default FileEditor
