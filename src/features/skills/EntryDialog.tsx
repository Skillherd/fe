import { useRef, useState } from 'react'
import type { FormEvent } from 'react'
import Icon from '../../components/Icon.tsx'
import Dialog from '../../components/Dialog.tsx'
import { importDirectory } from './entries.ts'
import type { Directory, Entry, Task } from './entries.ts'
import './EntryDialog.css'

type EntryDialogProps = {
  task: Task
  entries: Entry[]
  onChange: (entries: Entry[]) => void
  onDismiss: () => void
}

const createTitles = {
  skill: '직접 SKILL 추가하기',
  folder: '디렉터리 만들기',
  file: '파일 만들기',
}

const nameExamples = {
  skill: '예) frontend-code-style',
  folder: '예) references',
  file: '예) SKILL.md',
}

function actionLabels(task: Task) {
  switch (task.type) {
    case 'create':
      return { title: createTitles[task.kind], submit: '생성', style: 'primary' }
    case 'import':
      return { title: '로컬 디렉터리에서 SKILL 추가하기', submit: '추가', style: 'primary' }
    case 'rename':
      return task.entry.kind === 'skill'
        ? { title: 'SKILL 이름·설명 수정', submit: '저장', style: 'primary' }
        : { title: '이름 변경', submit: '변경', style: 'primary' }
    case 'delete':
      return {
        title: task.entry.kind === 'skill' ? 'SKILL을 삭제할까요?' : '선택한 항목을 삭제할까요?',
        submit: '삭제',
        style: 'danger',
      }
  }
}

function EntryDialog({ task, entries, onChange, onDismiss }: EntryDialogProps) {
  const [directory, setDirectory] = useState<Directory | null>(null)
  const [error, setError] = useState('')
  const inputRef = useRef<HTMLInputElement>(null)
  const current = 'entry' in task ? task.entry : null
  const kind = task.type === 'create' ? task.kind : current?.kind
  const labels = actionLabels(task)
  const itemLabel = kind === 'file' ? '파일' : '디렉터리'
  const renaming = task.type === 'rename' && kind !== 'skill'
  const nameLabel = renaming ? '새 이름' : `${kind === 'skill' ? 'SKILL' : itemLabel} 이름`

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (task.type === 'delete') {
      onChange(entries.filter((entry) => entry !== task.entry))
      return
    }

    const form = new FormData(event.currentTarget)
    const name = task.type === 'import' ? directory?.name : String(form.get('name')).trim()
    if (!name || name === '.' || name === '..' || /[/\\]/.test(name)) {
      setError(task.type === 'import' ? '추가할 디렉터리를 선택하세요.' : '올바른 이름을 입력하세요.')
      return
    }
    if (entries.some((entry) => entry !== current && entry.name === name)) {
      setError('같은 이름의 항목이 이미 있습니다.')
      return
    }

    const description = String(form.get('description') ?? '').trim()
    const modified = Date.now()
    if (task.type === 'import' && directory) {
      onChange([...entries, directory])
    } else if (task.type === 'rename') {
      const updated = { ...task.entry, name, modified }
      if (updated.kind === 'skill') updated.description = description
      onChange(entries.map((entry) => entry === task.entry ? updated : entry))
    } else if (task.type === 'create') {
      const entry: Entry = task.kind === 'file'
        ? { kind: 'file', name, modified, content: '' }
        : { kind: task.kind, name, description, modified, children: [] }
      onChange([...entries, entry])
    }
  }

  return (
    <Dialog className="entry-dialog" title={labels.title} onDismiss={onDismiss}>
      <form onSubmit={handleSubmit} onInput={() => setError('')}>
        {task.type === 'delete' ? (
          <div className="delete-details">
            <p>{task.entry.name}{kind !== 'skill' && ` ${itemLabel}`}</p>
            {kind === 'skill' && <p>SKILL 폴더 안의 모든 파일과 디렉터리가 함께 삭제됩니다.</p>}
            {kind === 'folder' && <p>디렉터리 안의 파일도 함께 삭제됩니다.</p>}
          </div>
        ) : task.type === 'import' ? (
          <>
            <div className="dialog-field">
              <label htmlFor="selected-directory">선택한 디렉터리</label>
              <div className="directory-picker">
                <input id="selected-directory" className="dialog-input" readOnly tabIndex={-1} value={directory?.name ?? ''} />
                <button className="action" type="button" onClick={() => inputRef.current?.click()}>
                  디렉터리 선택
                </button>
                <input
                  type="file"
                  ref={inputRef}
                  hidden
                  webkitdirectory=""
                  onChange={(event) => {
                    const files = event.currentTarget.files
                    if (files?.length) setDirectory(importDirectory(files))
                  }}
                />
              </div>
            </div>
            <div className="dialog-field">
              포함된 파일 · {directory?.children.length ?? 0}개 항목
              <div className="dialog-input directory-preview">
                {!directory && <p>디렉터리를 선택하면 파일 목록이 표시됩니다.</p>}
                {directory?.children.map((child) => (
                  <p key={child.name}>
                    <Icon name={child.kind === 'file' ? 'file' : 'folder'} size={16} />
                    {child.name}
                  </p>
                ))}
              </div>
            </div>
          </>
        ) : (
          <>
            {renaming && (
              <label className="dialog-field">
                선택한 {itemLabel}
                <input className="dialog-input" readOnly tabIndex={-1} value={current?.name} />
              </label>
            )}
            <label className="dialog-field">
              {nameLabel}
              <input
                className="dialog-input"
                name="name"
                required
                defaultValue={current?.name}
                placeholder={kind && nameExamples[kind]}
                aria-invalid={!!error}
                aria-describedby={error ? 'entry-error' : undefined}
              />
            </label>
            {kind === 'skill' && (
              <label className="dialog-field">
                SKILL 설명
                <textarea
                  className="dialog-input"
                  name="description"
                  placeholder="이 SKILL을 언제 사용하는지 적어 주세요."
                  defaultValue={current?.kind === 'skill' ? current.description : ''}
                />
              </label>
            )}
          </>
        )}
        {error && <p className="entry-error" id="entry-error" role="alert">{error}</p>}
        <div className="dialog-actions">
          <button className="action" type="button" onClick={onDismiss}>취소</button>
          <button className={`action ${labels.style}`} type="submit">{labels.submit}</button>
        </div>
      </form>
    </Dialog>
  )
}

export default EntryDialog
