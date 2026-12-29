import { useCallback, useState } from 'react'
import type { Analysis } from './preview.ts'

export type Task = {
  label: string
  condition: string
  children?: Task[]
}

export type Evidence = {
  task: string
  kind: '작업' | '조건' | '정책'
  detail?: string
}

type TaskBranchProps = {
  task: Task
  analysis: Analysis
  initialOpen?: boolean
  root?: boolean
  onEvidence: (evidence: Evidence) => void
}

type TaskInfoProps = {
  label: '조건' | '정책'
  value: string
  onShow: () => void
}

function TaskInfo({ label, value, onShow }: TaskInfoProps) {
  const [open, setOpen] = useState(false)
  return (
    <div className="task-info">
      <button aria-expanded={open} onClick={() => setOpen(!open)}>
        {label} {open ? '닫기' : '펼치기'}
      </button>
      {open && (
        <div>
          <p>{value}</p>
          <button onClick={onShow} aria-label={`${label} 근거 열기`}>근거 열기</button>
        </div>
      )}
    </div>
  )
}

function TaskBranch({ task, analysis, root, initialOpen = false, onEvidence }: TaskBranchProps) {
  const [open, setOpen] = useState(initialOpen)
  const children = task.children ?? []

  function toggle() {
    if (!children.length) {
      onEvidence({ task: task.label, kind: '작업' })
      return
    }
    setOpen(!open)
  }

  const reveal = useCallback((node: HTMLDivElement | null) => {
    if (!node || initialOpen) return
    const canvas = node.closest('.task-viewport')
    if (!canvas) return
    const card = node.querySelector('.task-card')
    if (!card) return
    const distance = card.getBoundingClientRect().right + 12 - canvas.getBoundingClientRect().right
    if (distance <= 0) return
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    canvas.scrollBy({ left: distance, behavior: reduce ? 'instant' : 'smooth' })
  }, [initialOpen])

  return (
    <div className="task-branch">
      <article className={root ? 'task-card root-task' : 'task-card'}>
        <button className="task-title" onClick={toggle} aria-expanded={children.length ? open : undefined}>
          <strong>{root ? '대표 추상 작업' : '하위 추상 작업'}</strong>
          {task.label}
        </button>
        <div className="task-facts">
          <TaskInfo
            label="조건"
            value={task.condition}
            onShow={() => onEvidence({ task: task.label, kind: '조건', detail: task.condition })}
          />
          <TaskInfo
            label="정책"
            value={analysis.policy}
            onShow={() => onEvidence({ task: task.label, kind: '정책', detail: analysis.policy })}
          />
        </div>
        <button className="task-source" onClick={() => onEvidence({ task: task.label, kind: '작업' })}>
          작업 근거 펼치기
        </button>
      </article>
      {open && (
        <div className="subtasks" ref={reveal}>
          {children.map((child) => (
            <TaskBranch key={child.label} task={child} analysis={analysis} onEvidence={onEvidence} />
          ))}
        </div>
      )}
    </div>
  )
}

export default TaskBranch
