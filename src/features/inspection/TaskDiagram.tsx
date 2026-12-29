import { useEffect, useRef, useState } from 'react'
import type { PointerEvent } from 'react'
import type { Directory, Entry } from '../skills/entries.ts'
import type { Analysis } from './preview.ts'
import TaskBranch from './TaskBranch.tsx'
import type { Evidence, Task } from './TaskBranch.tsx'
import './TaskDiagram.css'

type TaskDiagramProps = {
  skill: Directory
  analysis: Analysis
  expanded: boolean
  initialEvidence: boolean
  onExpand: (expanded: boolean) => void
}

function filePaths(entries: Entry[], prefix = ''): string[] {
  return entries.flatMap((entry) => {
    const name = prefix + entry.name
    if (entry.kind === 'file') return [name]
    return [name + '/', ...filePaths(entry.children, name + '/')]
  })
}

function createTask(analysis: Analysis, path: string): Task {
  const isReference = path.startsWith('references/')
  const children = analysis.branches.map((label, index) => ({
    label,
    condition: index === 0 && analysis.domain === 'Java' ? '입력 조건이 선택 사항인 경우' : analysis.condition,
    children: index === 0 && analysis.detail ? [{
      label: analysis.detail,
      condition: analysis.condition,
      children: [{ label: '세부 처리 결과를 확인한다.', condition: analysis.condition }],
    }] : [],
  }))
  return {
    label: isReference ? analysis.policy : analysis.task,
    condition: analysis.condition,
    children,
  }
}

type DiagramCanvasProps = {
  path: string
  analysis: Analysis
  expanded: boolean
  initialEvidence: boolean
  onOpen: () => void
}

function DiagramCanvas({ path, analysis, expanded, initialEvidence, onOpen }: DiagramCanvasProps) {
  const task = createTask(analysis, path)
  const [sources, setSources] = useState<Evidence[]>(
    initialEvidence ? [{ task: task.label, kind: '작업' }] : [],
  )
  const drag = useRef<{ x: number, y: number } | null>(null)
  const viewport = useRef<HTMLDivElement>(null)

  function showSource(source: Evidence) {
    setSources((items) => [
      source,
      ...items.filter((item) => item.kind !== source.kind || item.task !== source.task),
    ])
  }

  useEffect(() => {
    const view = viewport.current
    if (!view || !sources.length) return
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    view.scrollTo({ left: view.scrollWidth, top: 0, behavior: reduce ? 'instant' : 'smooth' })
  }, [sources])

  function startDrag(event: PointerEvent<HTMLDivElement>) {
    if (event.pointerType !== 'mouse' || event.button !== 0) return
    if (event.target instanceof Element && event.target.closest('button, .task-card, .evidence-card')) return
    const view = event.currentTarget
    drag.current = { x: event.clientX + view.scrollLeft, y: event.clientY + view.scrollTop }
    view.setPointerCapture(event.pointerId)
    view.dataset.dragging = 'true'
  }

  function pan(event: PointerEvent<HTMLDivElement>) {
    if (!drag.current) return
    event.currentTarget.scrollLeft = drag.current.x - event.clientX
    event.currentTarget.scrollTop = drag.current.y - event.clientY
  }

  return (
    <div
      ref={viewport}
      className="task-viewport"
      tabIndex={0}
      role="region"
      aria-label="작업 계층 다이어그램"
      onPointerDown={startDrag}
      onPointerMove={pan}
      onLostPointerCapture={(event) => {
        drag.current = null
        delete event.currentTarget.dataset.dragging
      }}
    >
      <div className="task-canvas">
        {expanded ? (
          <>
            <TaskBranch
              task={task}
              analysis={analysis}
              initialOpen={initialEvidence}
              onEvidence={showSource}
              root
            />
            {sources.length > 0 && (
              <div className="evidence-stack" aria-live="polite">
                {sources.map((item) => (
                  <aside className="evidence-card" key={item.kind + item.task} aria-label={`${item.kind} 근거`}>
                    <div>
                      <strong>{item.kind} 근거</strong>
                      <button
                        onClick={() => setSources(sources.filter((source) => source !== item))}
                        aria-label="근거 닫기"
                      >
                        닫기
                      </button>
                    </div>
                    <p>{item.task}</p>
                    {item.detail && <p>{item.detail}</p>}
                    <blockquote>“{analysis.quote}”</blockquote>
                    <small>{(item.task !== task.label || path.startsWith('references/')) && analysis.reference
                      ? analysis.reference : analysis.source}</small>
                  </aside>
                ))}
              </div>
            )}
          </>
        ) : (
          <>
            <div className="source-node">
              <strong>{path.endsWith('/') ? '디렉터리' : '파일'}</strong>
              <span>{path}</span>
            </div>
            <button className="task-card root-task" onClick={onOpen}>
              <strong>대표 추상 작업</strong>
              {task.label}
            </button>
          </>
        )}
      </div>
    </div>
  )
}

function TaskDiagram({ skill, analysis, expanded, initialEvidence, onExpand }: TaskDiagramProps) {
  const files = filePaths(skill.children)
  const defaultFile = files.find((file) => file === 'SKILL.md') ?? files[0] ?? ''
  const [file, setFile] = useState(defaultFile)
  const [revision, setRevision] = useState(0)
  const path = file || skill.name + '/'

  function selectFile(next: string, open = true) {
    setFile(next)
    setRevision((value) => value + 1)
    onExpand(open)
  }

  return (
    <section className="task-diagram">
      <h3>2. 파일/디렉터리별 분석 결과</h3>
      <div className="diagram-controls">
        <p>{skill.name} / {file}</p>
        <button onClick={() => selectFile(defaultFile)}>전체 보기</button>
        <button className="action primary" aria-expanded={expanded} onClick={() => selectFile(file, !expanded)}>
          계층 다이어그램 {expanded ? '접기' : '열기'}
        </button>
      </div>
      <p className="diagram-hint">작업 블록을 눌러 하위 작업을 펼치세요. 조건과 정책은 블록 안에서, 근거는 오른쪽에서 확인할 수 있어요.</p>
      <div className="diagram-workspace" data-expanded={expanded}>
        <div className="diagram-files">
          <strong>파일 / 디렉터리</strong>
          {['', ...files].map((entry) => (
            <button
              key={entry}
              aria-pressed={file === entry}
              onClick={() => selectFile(entry)}
              title={entry || skill.name}
            >
              {entry.split('/').filter(Boolean).at(-1) ?? skill.name}{!entry || entry.endsWith('/') ? '/' : ''}
            </button>
          ))}
        </div>
        <DiagramCanvas
          key={`${revision}-${expanded}`}
          path={path}
          analysis={analysis}
          expanded={expanded}
          initialEvidence={initialEvidence}
          onOpen={() => selectFile(file)}
        />
      </div>
    </section>
  )
}

export default TaskDiagram
