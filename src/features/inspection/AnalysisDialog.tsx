import { useRef, useState } from 'react'
import Dialog from '../../components/Dialog.tsx'
import Icon from '../../components/Icon.tsx'
import type { Directory } from '../skills/entries.ts'
import { previewAnalysis } from './preview.ts'
import type { Analysis } from './preview.ts'
import TaskDiagram from './TaskDiagram.tsx'
import './AnalysisDialog.css'

type AnalysisDialogProps = {
  skills: Directory[]
  onDismiss: () => void
}

type SkillAnalysisProps = {
  skill: Directory
  analysis: Analysis
}

function SkillAnalysis({ skill, analysis }: SkillAnalysisProps) {
  const [expanded, setExpanded] = useState(false)
  const [initialEvidence, setInitialEvidence] = useState(false)

  function showDiagram(open: boolean, withEvidence = false) {
    setExpanded(open)
    setInitialEvidence(withEvidence)
  }

  return (
    <div className="skill-analysis">
      {!expanded && (
        <section className="analysis-overview">
          <h3>1. SKILL 전체 분석 정보</h3>
          <dl>
            <div><dt>목적</dt><dd>{analysis.purpose}</dd></div>
            <div><dt>주역할</dt><dd>{analysis.role}</dd></div>
            <div><dt>보조역할 목록</dt><dd>{analysis.secondary}</dd></div>
            <div>
              <dt>분야 판정 상태</dt>
              <dd>{analysis.domain === '사용자 정의'
                ? '사용자 정의 SKILL · 미리보기'
                : `분야 확인됨 · 소프트웨어 개발 / ${analysis.domain} · 기존 분류표에 포함`}</dd>
            </div>
            <div>
              <dt>근거 참조 목록</dt>
              <dd>
                <button onClick={() => showDiagram(true, true)}>
                  {analysis.source} · 수행 규칙의 원문 근거
                  {analysis.reference && <span>{analysis.reference} · 조건 및 정책의 상세 근거</span>}
                </button>
              </dd>
            </div>
          </dl>
        </section>
      )}
      <TaskDiagram
        skill={skill}
        analysis={analysis}
        expanded={expanded}
        initialEvidence={initialEvidence}
        onExpand={showDiagram}
      />
    </div>
  )
}

function AnalysisDialog({ skills, onDismiss }: AnalysisDialogProps) {
  const [active, setActive] = useState<string | null>(null)
  const listRef = useRef<HTMLDivElement>(null)

  function toggle(name: string, button: HTMLButtonElement) {
    const opening = name !== active
    setActive(opening ? name : null)
    if (opening) {
      requestAnimationFrame(() => {
        const list = listRef.current
        if (!list) return
        const offset = button.getBoundingClientRect().top - list.getBoundingClientRect().top
        if (offset > 36 || offset < 0) list.scrollTop += offset
      })
    }
  }

  return (
    <Dialog className="analysis-dialog" title="공통 SKILL 검사 상세 결과" onDismiss={onDismiss}>
      <div className="analysis-tabs" aria-label="분석 종류" role="group">
        <span aria-current="true">SKILL별 상세 분석</span>
        <button disabled>중복 SKILL 탐지 (예정)</button>
        <button disabled>충돌 정책 탐지 (예정)</button>
      </div>
      <div className="analysis-list" ref={listRef}>
        <p>분석한 SKILL {skills.length}개</p>
        {skills.map((skill) => {
          const open = skill.name === active
          const analysis = previewAnalysis(skill)
          return (
            <section key={skill.name} className="analysis-item">
              <button
                className="analysis-toggle"
                aria-expanded={open}
                onClick={(event) => toggle(skill.name, event.currentTarget)}
              >
                <Icon name="folder" />
                <span>{skill.name}</span>
                <small>{analysis.category}</small>
                <strong>{open ? '접기' : '펼치기'}</strong>
                <Icon name="down" size={16} />
              </button>
              {open && <SkillAnalysis skill={skill} analysis={analysis} />}
            </section>
          )
        })}
      </div>
      <div className="dialog-actions">
        <button className="action" onClick={onDismiss}>닫기</button>
      </div>
    </Dialog>
  )
}

export default AnalysisDialog
