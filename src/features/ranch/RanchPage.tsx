import { useState } from 'react'
import githubIcon from '../../assets/github.svg'
import Icon from '../../components/Icon.tsx'
import SkillExplorer from '../skills/SkillExplorer.tsx'
import type { Directory, Entry } from '../skills/entries.ts'
import InspectionStatus from '../inspection/InspectionStatus.tsx'
import { missingSkills } from '../inspection/preview.ts'
import MemberList from './MemberList.tsx'
import { currentUser } from './ranch.ts'
import type { Ranch } from './ranch.ts'
import './RanchPage.css'

type RanchPageProps = {
  ranch: Ranch
  personalSkills: Entry[]
  onChange: (ranch: Ranch) => void
}

function RanchPage({ ranch, personalSkills, onChange }: RanchPageProps) {
  const [explorer, setExplorer] = useState<{ folder?: string } | null>(null)
  const [notice, setNotice] = useState('')
  const { name, description, repository, skills, inspectionStartedAt } = ranch

  function updateSkills(entries: Entry[]) {
    setNotice('')
    onChange({
      ...ranch,
      skills: entries.filter((entry): entry is Directory => entry.kind === 'skill'),
      inspectionStartedAt: undefined,
    })
  }

  function importSkills() {
    const next = missingSkills(ranch, personalSkills)
    if (next.length) updateSkills([...skills, ...next])
    else setNotice('새로 가져올 SKILL이 없습니다.')
  }

  const importButton = (
    <button className="action" onClick={importSkills}>
      <Icon name="import" size={18} />
      팀원들의 SKILL 자동으로 가져오기
    </button>
  )

  return (
    <div className="ranch-detail">
      <header>
        <a className="ranch-back" href="#ranches">
          <Icon name="back" size={18} />뒤로 돌아가기
        </a>
        <div className="project-heading">
          <div>
            <h1>{name}</h1>
            {description && <p>{description}</p>}
          </div>
          <div className="project-repository">
            <div>
              <p>연결된 GitHub 저장소 <strong>연결됨</strong></p>
              <span><img src={githubIcon} alt="" />{repository}</span>
            </div>
            <a className="action" href={`https://github.com/${repository}`} target="_blank" rel="noreferrer">
              GitHub에서 보기
            </a>
          </div>
        </div>
      </header>

      <MemberList members={ranch.members} onChange={(members) => onChange({ ...ranch, members })} />

      <section className="ranch-panel shared-skills" aria-labelledby="shared-heading">
        <div className="panel-heading">
          <h2 id="shared-heading">공통 SKILL <span>{skills.length}개</span></h2>
          {skills.length > 0 && (
            <div className="shared-actions">
              <button className="action primary" onClick={() => setExplorer({})}>
                <Icon name="edit" size={18} />수정하기
              </button>
              {importButton}
            </div>
          )}
        </div>
        {skills.length ? (
          <div className="shared-list">
            <div className="shared-columns" aria-hidden="true">
              <span>SKILL 이름</span><span>설명</span><span>생성한 팀원</span>
            </div>
            {skills.map((skill) => (
              <button key={skill.name} className="shared-columns" onClick={() => setExplorer({ folder: skill.name })}>
                <span><Icon name="folder" size={19} />{skill.name}</span>
                <span>{skill.description || '—'}</span>
                <span>{skill.author ?? currentUser}</span>
              </button>
            ))}
          </div>
        ) : (
          <div className="shared-empty">
            <h3>아직 등록된 공통 SKILL이 없어요.</h3>
            <p>팀에서 함께 사용할 SKILL을 추가해보세요.</p>
            <div className="shared-actions">
              <button className="action primary" onClick={() => setExplorer({})}>
                <Icon name="add" size={18} />공통 SKILL 추가하기
              </button>
              {importButton}
            </div>
          </div>
        )}
        {notice && <p className="ranch-notice" role="status">{notice}</p>}
        {!inspectionStartedAt && (
          <div className="inspection-start">
            <p>아직 실행한 검사가 없습니다.</p>
            <button
              className={skills.length ? 'action primary' : 'action'}
              disabled={!skills.length}
              onClick={() => {
                setNotice('')
                onChange({ ...ranch, inspectionStartedAt: Date.now() })
              }}
            >
              현재 등록된 SKILL들 검사하기
            </button>
          </div>
        )}
      </section>

      {inspectionStartedAt && (
        <InspectionStatus skills={skills} startedAt={inspectionStartedAt} />
      )}
      {explorer && (
        <SkillExplorer
          ranchName={name}
          initialFolder={explorer.folder}
          skills={skills}
          onChange={updateSkills}
          onDismiss={() => setExplorer(null)}
        />
      )}
    </div>
  )
}

export default RanchPage
