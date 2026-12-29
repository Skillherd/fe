import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import type { KeyboardEvent, MouseEvent } from 'react'
import Icon from '../../components/Icon.tsx'
import ExplorerPath from './ExplorerPath.tsx'
import type { Entry, Task } from './entries.ts'

type EntryListProps = {
  path: string[]
  ranchName?: string
  entries: Entry[]
  activeEntry?: Entry
  onOpen: (entry: Entry) => void
  onParent: () => void
  onTask: (task: Task) => void
}

type MenuPosition = {
  x: number
  y: number
  alignRight: boolean
  entry?: Entry
}

function entryType(entry: Entry) {
  if (entry.kind === 'skill') return 'SKILL 폴더'
  if (entry.kind === 'folder') return '파일 폴더'
  return entry.name.toLowerCase().endsWith('.md') ? 'Markdown 파일' : '파일'
}

function modifiedLabel(modified: number, now: number) {
  const minutes = Math.floor((now - modified) / 60000)
  if (minutes < 1) return '방금 전'
  if (minutes < 60) return `${minutes}분 전`
  return new Date(modified).toLocaleDateString('ko-KR')
}

function EntryList({ path, ranchName, entries, activeEntry, onOpen, onParent, onTask }: EntryListProps) {
  const [menu, setMenu] = useState<MenuPosition | null>(null)
  const [now, setNow] = useState(Date.now)
  const menuRef = useRef<HTMLDivElement>(null)
  const isRoot = path.length === 0
  const sharedRoot = isRoot && !!ranchName
  const selected = menu?.entry
  const currentPath = path.join(' / ')

  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 60000)
    return () => window.clearInterval(timer)
  }, [])

  useLayoutEffect(() => {
    const popup = menuRef.current
    if (!popup || !menu) return
    popup.showPopover()
    const bounds = popup.getBoundingClientRect()
    const left = menu.alignRight ? menu.x - bounds.width : menu.x
    popup.style.left = `${Math.max(8, Math.min(left, window.innerWidth - bounds.width - 8))}px`
    popup.style.top = `${Math.max(8, Math.min(menu.y, window.innerHeight - bounds.height - 8))}px`
    popup.querySelector('button')?.focus()
  }, [menu])

  function showMenu(event: MouseEvent | KeyboardEvent, entry?: Entry, alignRight = false) {
    event.preventDefault()
    event.stopPropagation()
    const bounds = event.currentTarget.getBoundingClientRect()
    const atPointer = 'clientX' in event && event.type === 'contextmenu' && event.clientX > 0
    setMenu({
      x: atPointer ? event.clientX : alignRight ? bounds.right : bounds.left,
      y: atPointer ? event.clientY : bounds.top + Math.min(44, bounds.height + 4),
      alignRight,
      entry,
    })
  }

  function handleKey(event: KeyboardEvent, entry?: Entry) {
    if (event.key === 'ContextMenu' || (event.key === 'F10' && event.shiftKey)) {
      showMenu(event, entry)
    }
  }

  function startTask(task: Task) {
    menuRef.current?.hidePopover()
    onTask(task)
  }

  function openSelected(entry: Entry) {
    menuRef.current?.hidePopover()
    onOpen(entry)
  }

  return (
    <div className="explorer-body">
      <div className="explorer-toolbar">
        {(!isRoot || sharedRoot) && (
          <button className="explorer-back" aria-label={sharedRoot ? 'Ranch로 돌아가기' : '상위 폴더'} onClick={onParent}>
            <Icon name="back" />
          </button>
        )}
        {sharedRoot ? (
          <ExplorerPath path={[ranchName, '공통 SKILL']} />
        ) : isRoot ? (
          <p className="explorer-path">전체 {entries.length}개</p>
        ) : (
          <ExplorerPath path={path} />
        )}
        <button className="action primary" onClick={(event) => showMenu(event, undefined, true)}>
          <Icon name="add" size={18} />
          추가
        </button>
      </div>
      {(entries.length > 0 || sharedRoot) && (
        <div className="entry-columns" aria-hidden="true">
          <span>이름</span>
          <span>{sharedRoot ? '수정한 날짜' : '수정일'}</span>
          <span>유형</span>
        </div>
      )}
      <div
        key={currentPath}
        className="entry-list"
        role="group"
        aria-label={`${currentPath || (sharedRoot ? '공통 SKILL' : '나만의 SKILL')} 항목`}
        onContextMenu={(event) => showMenu(event)}
      >
        {entries.length === 0 && (
          <button className="explorer-empty" onClick={(event) => showMenu(event)} onKeyDown={handleKey}>
            <Icon name={isRoot ? 'skills' : 'folder'} size={44} />
            <strong>{sharedRoot ? '아직 공통 SKILL이 없어요.' : isRoot ? '첫 SKILL을 추가해 보세요' : '이 폴더는 비어 있어요'}</strong>
            {sharedRoot ? (
              <>
                <span className="pointer-hint">빈 영역을 우클릭해 공통 SKILL을 추가하세요.</span>
                <span className="touch-hint">여기를 눌러 공통 SKILL을 추가하세요.</span>
              </>
            ) : (
              <span>{isRoot ? '직접 작성하거나 로컬 폴더에서 가져오세요.' : '여기를 눌러 디렉터리나 파일을 만드세요.'}</span>
            )}
          </button>
        )}
        {entries.map((entry) => (
          <div
            className="entry-row"
            key={entry.name}
            data-selected={(activeEntry ?? selected) === entry}
            onContextMenu={(event) => showMenu(event, entry)}
          >
            <button
              className="entry-columns"
              aria-keyshortcuts="Shift+F10"
              onClick={() => onOpen(entry)}
              onKeyDown={(event) => handleKey(event, entry)}
            >
              <span className="entry-name">
                <Icon name={entry.kind === 'file' ? 'file' : 'folder'} />
                <span className="entry-label">
                  <span title={entry.name}>{entry.name}</span>
                  {entry.kind === 'skill' && entry.description && (
                    <small title={entry.description}>{entry.description}</small>
                  )}
                </span>
              </span>
              <span>{modifiedLabel(entry.modified, now)}</span>
              <span>{entryType(entry)}</span>
            </button>
            <button
              className="entry-options"
              aria-label={`${entry.name} 관리`}
              onClick={(event) => showMenu(event, entry, true)}
            >
              ⋯
            </button>
          </div>
        ))}
      </div>
      <p className="explorer-note">
        <span>{isRoot && !sharedRoot ? '새로고침하면 변경 사항이 사라집니다.' : `${entries.length}개 항목`}</span>
        <span className="pointer-hint">{sharedRoot ? '우클릭으로 추가 및 관리' : '빈 곳을 우클릭해 항목을 추가할 수 있어요.'}</span>
      </p>
      {menu && (
        <div
          className="entry-menu"
          ref={menuRef}
          popover="auto"
          onToggle={(event) => {
            if (event.newState === 'closed') setMenu(null)
          }}
        >
          {selected ? (
            <>
              {!isRoot && (
                <button onClick={() => openSelected(selected)}>
                  <Icon name={selected.kind === 'file' ? 'file' : 'folder'} />
                  열기 / 편집
                </button>
              )}
              <button onClick={() => startTask({ type: 'rename', entry: selected })}>
                <Icon name="edit" />
                {isRoot ? '이름·설명 수정' : '이름 변경'}
              </button>
              <button className="entry-delete" onClick={() => startTask({ type: 'delete', entry: selected })}>
                <Icon name="trash" />삭제
              </button>
            </>
          ) : isRoot ? (
            <>
              <button onClick={() => startTask({ type: 'create', kind: 'skill' })}>
                <Icon name="edit" />직접 SKILL 추가하기
              </button>
              <button onClick={() => startTask({ type: 'import' })}>
                <Icon name="import" />로컬 디렉터리에서 SKILL 추가하기
              </button>
            </>
          ) : (
            <>
              <button onClick={() => startTask({ type: 'create', kind: 'folder' })}>
                <Icon name="folder" />디렉터리 만들기
              </button>
              <button onClick={() => startTask({ type: 'create', kind: 'file' })}>
                <Icon name="file" />파일 만들기
              </button>
            </>
          )}
        </div>
      )}
    </div>
  )
}

export default EntryList
