import { useEffect, useState } from 'react'
import githubIcon from '../../assets/github.svg'
import ranchImage from '../../assets/ranch.png'
import HomeLink from '../../components/HomeLink.tsx'
import Icon from '../../components/Icon.tsx'
import { DialogHeaderActions } from '../../components/dialogHeaderActions.ts'
import AccountMenu from './AccountMenu.tsx'
import RanchDialog from './RanchDialog.tsx'
import RanchActionDialog from './RanchActionDialog.tsx'
import RanchNotifications, { NotificationButton } from './RanchNotifications.tsx'
import { joinInvitedRanch, previewInvitations } from './ranchInvitations.ts'
import type { RanchInvitation } from './ranchInvitations.ts'
import RanchPage from '../ranch/RanchPage.tsx'
import { createRanch } from '../ranch/ranch.ts'
import type { Ranch, RanchFields } from '../ranch/ranch.ts'
import type { Entry } from '../skills/entries.ts'
import './DashboardPage.css'

type RanchAction = { type: 'rename' | 'delete', ranch: Ranch }
type DashboardState = {
  ranches: Ranch[]
  invitations: readonly RanchInvitation[]
}

function DashboardPage() {
  const [{ ranches, invitations }, setDashboard] = useState<DashboardState>({
    ranches: [],
    invitations: previewInvitations,
  })
  const [personalSkills, setPersonalSkills] = useState<Entry[]>([])
  const [hash, setHash] = useState(window.location.hash)
  const [creating, setCreating] = useState(false)
  const [action, setAction] = useState<RanchAction | null>(null)
  const [notificationsOpen, setNotificationsOpen] = useState(false)
  const current = ranches.find((ranch) => hash === `#ranch/${ranch.id}`)
  const notificationButton = <NotificationButton onOpen={() => setNotificationsOpen(true)} />

  useEffect(() => {
    function navigate() {
      setHash(window.location.hash)
      setAction(null)
      setCreating(false)
      window.scrollTo({ top: 0, behavior: 'instant' })
    }
    window.addEventListener('hashchange', navigate)
    return () => window.removeEventListener('hashchange', navigate)
  }, [])

  function addRanch(fields: RanchFields) {
    const ranch = createRanch(fields)
    setDashboard((previous) => ({ ...previous, ranches: [...previous.ranches, ranch] }))
    setCreating(false)
  }

  function updateRanch(updated: Ranch) {
    setDashboard((previous) => ({
      ...previous,
      ranches: previous.ranches.map((ranch) => ranch.id === updated.id ? updated : ranch),
    }))
  }

  function acceptInvitation(invitationId: string) {
    setDashboard((previous) => {
      const invitation = previous.invitations.find((item) => item.id === invitationId)
      if (!invitation) return previous

      const alreadyJoined = previous.ranches.some((ranch) => ranch.id === invitation.ranch.id)
      return {
        ranches: alreadyJoined ? previous.ranches : [...previous.ranches, joinInvitedRanch(invitation)],
        invitations: previous.invitations.filter((item) => item.id !== invitationId),
      }
    })
  }

  function confirmAction(name: string) {
    if (!action) return
    if (action.type === 'delete') {
      setDashboard((previous) => ({
        ...previous,
        ranches: previous.ranches.filter((ranch) => ranch.id !== action.ranch.id),
      }))
    } else {
      updateRanch({ ...action.ranch, name })
    }
    setAction(null)
  }

  return (
    <div className="dashboard">
      <DialogHeaderActions value={notificationButton}>
        <img className="ranch-landscape" src={ranchImage} alt="" />
        <header className="dashboard-header">
          <HomeLink />
          {notificationButton}
          <AccountMenu skills={personalSkills} onSkillsChange={setPersonalSkills} />
        </header>
        <main className="dashboard-content" aria-label={current?.name ?? '내 Ranch'}>
          {current ? (
            <RanchPage key={current.id} ranch={current} personalSkills={personalSkills} onChange={updateRanch} />
          ) : ranches.length === 0 ? (
            <section className="ranch-empty">
              <h1>첫 Ranch를 만들어 보세요</h1>
              <p>GitHub 저장소를 연결하고 팀의 SKILL을 한곳에서 관리하세요.</p>
              <button className="action primary large" onClick={() => setCreating(true)}>
                <Icon name="add" />
                Ranch 생성
              </button>
            </section>
          ) : (
            <section className="ranch-list">
              <div className="dashboard-heading">
                <h1>내 Ranch</h1>
                <span aria-live="polite">{ranches.length}개</span>
                <button className="action primary" onClick={() => setCreating(true)}>
                  <Icon name="add" size={18} />
                  Ranch 추가하기
                </button>
              </div>
              <div className="ranch-grid">
                {ranches.map((ranch) => (
                  <article className="ranch-card" key={ranch.id}>
                    <div className="ranch-summary">
                      <h2><a href={`#ranch/${ranch.id}`}>{ranch.name}</a></h2>
                      {ranch.description && <p>{ranch.description}</p>}
                    </div>
                    <div className="ranch-links">
                      <p className="ranch-repo">
                        <img src={githubIcon} alt="GitHub" />
                        {ranch.repository}
                      </p>
                      <div className="ranch-actions">
                        <button aria-label={`${ranch.name} Ranch 수정`} onClick={() => setAction({ type: 'rename', ranch })}>
                          <Icon name="edit" />
                        </button>
                        <button aria-label={`${ranch.name} Ranch 삭제`} onClick={() => setAction({ type: 'delete', ranch })}>
                          <Icon name="trash" />
                        </button>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            </section>
          )}
        </main>
        {creating && <RanchDialog onCreate={addRanch} onDismiss={() => setCreating(false)} />}
        {action && (
          <RanchActionDialog
            action={action.type}
            ranch={action.ranch}
            onConfirm={confirmAction}
            onDismiss={() => setAction(null)}
          />
        )}
      </DialogHeaderActions>
      {notificationsOpen && (
        <RanchNotifications
          invitations={invitations}
          onAccept={acceptInvitation}
          onDismiss={() => setNotificationsOpen(false)}
        />
      )}
    </div>
  )
}

export default DashboardPage
