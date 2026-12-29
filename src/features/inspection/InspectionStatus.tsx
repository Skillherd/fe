import { useEffect, useRef, useState } from 'react'
import type { Directory } from '../skills/entries.ts'
import { previewMetrics } from './preview.ts'
import AnalysisDialog from './AnalysisDialog.tsx'
import './InspectionStatus.css'

const steps = [
  '각 SKILL들 분석 및 역할 정리 중',
  '중복되는 SKILL들 탐지 중',
  '역할이 충돌하는 SKILL들 탐지 중',
]
const stepDuration = 1400

type InspectionStatusProps = {
  startedAt: number
  skills: Directory[]
}

function InspectionStatus({ startedAt, skills }: InspectionStatusProps) {
  const [step, setStep] = useState(() => Math.floor((Date.now() - startedAt) / stepDuration))
  const [showDetails, setShowDetails] = useState(false)
  const panel = useRef<HTMLElement>(null)
  const complete = step >= steps.length

  useEffect(() => {
    if (complete) return
    const delay = startedAt + (step + 1) * stepDuration - Date.now()
    const timer = window.setTimeout(() => setStep((index) => index + 1), delay)
    return () => window.clearTimeout(timer)
  }, [complete, startedAt, step])

  useEffect(() => {
    if (Date.now() - startedAt < stepDuration) panel.current?.focus({ preventScroll: true })
  }, [startedAt])

  useEffect(() => {
    const element = panel.current
    if (element !== document.activeElement || !element) return
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    element.scrollIntoView({ block: 'nearest', behavior: reduce ? 'instant' : 'smooth' })
  }, [complete])

  return (
    <section ref={panel} tabIndex={-1} className="ranch-panel inspection" aria-label="공통 SKILL 검사">
      {complete ? (
        <>
          <h2 role="status">검사가 완료되었습니다.</h2>
          <dl className="inspection-metrics">
            {previewMetrics(skills).map(([name, value]) => (
              <div key={name}><dt>{name}</dt><dd>{value}</dd></div>
            ))}
          </dl>
          <div className="inspection-footer">
            <p>미리보기용 예시 결과입니다.</p>
            <button className="action primary" aria-haspopup="dialog" onClick={() => setShowDetails(true)}>
              상세 조회
            </button>
          </div>
          {showDetails && <AnalysisDialog skills={skills} onDismiss={() => setShowDetails(false)} />}
        </>
      ) : (
        <>
          <div className="panel-heading" role="status">
            <h2>공통 SKILL 검사 중</h2>
            <strong>{step + 1} / {steps.length} 단계</strong>
          </div>
          <div
            className="inspection-progress"
            role="progressbar"
            aria-label="전체 검사 진행률"
            aria-valuenow={step + 1}
            aria-valuemin={0}
            aria-valuemax={steps.length}
          >
            <div style={{ transform: `scaleX(${(step + 1) / steps.length})` }} />
          </div>
          <ol>
            {steps.map((label, index) => (
              <li key={label} aria-current={index === step ? 'step' : undefined}>
                <span>{index + 1}. {label}</span>
                <strong>{index < step ? '완료' : index === step ? '진행 중' : '대기'}</strong>
              </li>
            ))}
          </ol>
        </>
      )}
    </section>
  )
}

export default InspectionStatus
