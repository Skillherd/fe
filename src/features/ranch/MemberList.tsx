import { useId, useRef, useState } from 'react'
import Dialog from '../../components/Dialog.tsx'
import Icon from '../../components/Icon.tsx'
import { contributors, currentUser, findCandidates } from './ranch.ts'
import type { Member, Role } from './ranch.ts'
import './MemberList.css'

type MemberListProps = {
  members: Member[]
  onChange: (members: Member[]) => void
}

type MemberAction = { type: 'invite' | 'remove', member: Member }
const roles: Role[] = ['관리자', '팀원']

function MemberIdentity({ member }: { member: Member }) {
  return (
    <div className="member-identity">
      <span className="member-icon"><Icon name="profile" size={18} /></span>
      <div>
        <p>{member.login}</p>
        <small>{member.email}</small>
      </div>
    </div>
  )
}

type RolePickerProps = {
  member: Member
  onSelect: (role: Role) => void
}

function RolePicker({ member, onSelect }: RolePickerProps) {
  const id = useId()
  const trigger = useRef<HTMLButtonElement>(null)

  return (
    <>
      <button
        className="role-trigger"
        ref={trigger}
        popoverTarget={id}
        aria-label={`${member.login} 역할 변경, 현재 ${member.role}`}
      >
        {member.role}<Icon name="down" size={16} />
      </button>
      <div
        className="role-menu"
        popover="auto"
        id={id}
        onBeforeToggle={(event) => {
          const button = trigger.current
          if (!button || event.newState !== 'open' || CSS.supports('position-area: bottom span-left')) return
          const rect = button.getBoundingClientRect()
          const menu = event.currentTarget
          menu.style.left = `${Math.max(8, rect.right - 136)}px`
          menu.style.top = `${rect.bottom + 112 < window.innerHeight ? rect.bottom + 4 : rect.top - 106}px`
        }}
      >
        {roles.map((role) => (
          <button
            key={role}
            aria-pressed={role === member.role}
            onClick={(event) => {
              event.currentTarget.closest<HTMLElement>('[popover]')?.hidePopover()
              onSelect(role)
              trigger.current?.focus()
            }}
          >
            {role}
          </button>
        ))}
      </div>
    </>
  )
}

function MemberList({ members, onChange }: MemberListProps) {
  const [query, setQuery] = useState('')
  const [searching, setSearching] = useState(false)
  const [action, setAction] = useState<MemberAction | null>(null)
  const [notice, setNotice] = useState('')
  const candidates = findCandidates(query, members)
  const showResults = searching && !!query.trim()

  function invite(member: Member, role: Role) {
    onChange([...members, { ...member, role }])
    setNotice(`${member.login} 님을 ${role === '관리자' ? '관리자로' : '팀원으로'} 초대했습니다.`)
    setQuery('')
    setAction(null)
  }

  function inviteContributors() {
    const missing = contributors.filter((user) => !members.some((member) => member.email === user.email))
    if (missing.length) onChange([...members, ...missing])
    setNotice(missing.length ? `저장소 팀원 ${missing.length}명을 초대했습니다.` : '저장소의 모든 팀원이 참여 중입니다.')
  }

  return (
    <section className="ranch-panel members" aria-labelledby="member-heading">
      <div className="panel-heading">
        <h2 id="member-heading">팀원 목록 <span>{members.length}명</span></h2>
        <div
          className="member-search"
          onBlur={(event) => {
            if (!event.currentTarget.contains(event.relatedTarget)) setSearching(false)
          }}
          onKeyDown={(event) => {
            if (event.key === 'Escape') {
              event.currentTarget.querySelector('input')?.focus()
              setSearching(false)
            }
            if (event.key === 'ArrowDown' && event.target instanceof HTMLInputElement) {
              event.preventDefault()
              event.currentTarget.querySelector('button')?.focus()
            }
          }}
        >
          <input
            type="search"
            value={query}
            placeholder="GitHub 이메일로 팀원 검색"
            aria-label="GitHub 이메일로 팀원 검색"
            autoComplete="off"
            onChange={(event) => {
              setQuery(event.currentTarget.value)
              setSearching(true)
            }}
            onFocus={() => setSearching(true)}
            onClick={() => setSearching(true)}
          />
          {showResults && (
            <div className="search-results" onMouseDown={(event) => event.preventDefault()}>
              {candidates.length ? candidates.map((user) => (
                <div key={user.email} className="member-result">
                  <MemberIdentity member={user} />
                  <button
                    className="action primary"
                    aria-label={`${user.login} 초대하기`}
                    onClick={() => {
                      setSearching(false)
                      setAction({ type: 'invite', member: user })
                    }}
                  >
                    초대하기
                  </button>
                </div>
              )) : (
                <p role="status">{members.some((user) => user.email === query.trim().toLowerCase())
                  ? '이미 참여 중인 팀원입니다.' : '검색 결과가 없습니다.'}</p>
              )}
            </div>
          )}
        </div>
        <button className="action auto-invite" onClick={inviteContributors}>
          <Icon name="add" size={18} />
          해당 레포지토리에 연결된 팀원 자동으로 초대하기
        </button>
      </div>
      {members.map((member) => (
        <div className="member-row" key={member.email}>
          <span className="member-icon"><Icon name="profile" size={18} /></span>
          <span>{member.login}{member.login === currentUser && ' (나)'}</span>
          <RolePicker
            member={member}
            onSelect={(role) => {
              onChange(members.map((item) => item === member ? { ...item, role } : item))
              setNotice('')
            }}
          />
          <button
            className="member-remove"
            aria-label={`${member.login} 삭제하기`}
            onClick={() => setAction({ type: 'remove', member })}
          >
            <Icon name="trash" size={16} /><span>삭제하기</span>
          </button>
        </div>
      ))}
      {notice && <p className="ranch-notice" role="status">{notice}</p>}
      {action?.type === 'invite' && (
        <Dialog className="invite-dialog" title="팀원 초대" onDismiss={() => setAction(null)}>
          <MemberIdentity member={action.member} />
          <p>초대할 권한을 선택하세요.</p>
          <div className="dialog-actions">
            {roles.map((role) => (
              <button
                className={role === '팀원' ? 'action primary' : 'action'}
                key={role}
                onClick={() => invite(action.member, role)}
              >
                {role === '관리자' ? '관리자로 초대하기' : '팀원으로 초대하기'}
              </button>
            ))}
          </div>
        </Dialog>
      )}
      {action?.type === 'remove' && (
        <Dialog className="ranch-action-dialog" title="팀원을 삭제할까요?" onDismiss={() => setAction(null)}>
          <p>{action.member.login} 님을 이 Ranch의 팀원 목록에서 삭제합니다.</p>
          <div className="dialog-actions">
            <button className="action" onClick={() => setAction(null)}>취소</button>
            <button
              className="action danger"
              onClick={() => {
                onChange(members.filter((member) => member !== action.member))
                setAction(null)
                setNotice('')
              }}
            >
              삭제
            </button>
          </div>
        </Dialog>
      )}
    </section>
  )
}

export default MemberList
