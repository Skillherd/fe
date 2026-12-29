import { useId, useLayoutEffect, useRef, useState } from 'react'
import bell from '../../assets/bell.svg'
import Dialog from '../../components/Dialog.tsx'
import type { RanchInvitation } from './ranchInvitations.ts'
import './RanchNotifications.css'

type NotificationButtonProps = {
  onOpen: () => void
}

export function NotificationButton({ onOpen }: NotificationButtonProps) {
  return (
    <button className="notification-button" type="button" aria-label="알림 열기" aria-haspopup="dialog" onClick={onOpen}>
      <img src={bell} alt="" />
    </button>
  )
}

type RanchNotificationsProps = {
  invitations: readonly RanchInvitation[]
  onAccept: (invitationId: string) => void
  onDismiss: () => void
}

function RanchNotifications({ invitations, onAccept, onDismiss }: RanchNotificationsProps) {
  const headingId = useId()
  const [selected, setSelected] = useState<RanchInvitation | null>(null)
  const [acceptedId, setAcceptedId] = useState<string | null>(null)
  const statusRef = useRef<HTMLParagraphElement>(null)

  useLayoutEffect(() => {
    if (acceptedId) statusRef.current?.focus({ preventScroll: true })
  }, [acceptedId])

  function confirmInvitation(invitation: RanchInvitation) {
    onAccept(invitation.id)
    setAcceptedId(invitation.id)
    setSelected(null)
  }

  return (
    <Dialog className="notification-inbox" title="알림" onDismiss={onDismiss}>
      {acceptedId && (
        <p className="notification-status" ref={statusRef} role="status" tabIndex={-1}>
          초대를 수락했어요.
        </p>
      )}
      <section className="notification-invitations" aria-labelledby={headingId}>
        <h3 id={headingId}>받은 초대</h3>
        {invitations.length ? (
          <ul className="notification-list">
            {invitations.map((invitation) => (
              <li key={invitation.id}>
                <button className="notification-item" type="button" aria-haspopup="dialog" onClick={() => setSelected(invitation)}>
                  <span className="notification-item-copy">
                    <strong>{invitation.ranch.name}</strong>
                    <span>@{invitation.invitedBy.login} · {invitation.receivedAt}</span>
                  </span>
                  <span className="notification-item-action">초대 보기</span>
                </button>
              </li>
            ))}
          </ul>
        ) : <p className="notification-empty">받은 초대가 없어요.</p>}
      </section>
      {selected && (
        <Dialog className="ranch-invitation-dialog" title="Ranch 초대 수락" onDismiss={() => setSelected(null)}>
          <dl className="invitation-ranch">
            <div>
              <dt>목장 이름</dt>
              <dd className="invitation-ranch-name">{selected.ranch.name}</dd>
            </div>
            <div>
              <dt>목장 설명</dt>
              <dd>{selected.ranch.description || '등록된 설명이 없어요.'}</dd>
            </div>
          </dl>
          <dl className="invitation-metadata">
            <div>
              <dt>초대한 사람</dt>
              <dd>{selected.invitedBy.name} (@{selected.invitedBy.login})</dd>
            </div>
            <div>
              <dt>초대 권한</dt>
              <dd className="invitation-role">{selected.role}</dd>
            </div>
          </dl>
          <div className="dialog-actions">
            <button className="action" type="button" onClick={() => setSelected(null)}>취소</button>
            <button className="action primary" type="button" onClick={() => confirmInvitation(selected)}>초대 수락</button>
          </div>
        </Dialog>
      )}
    </Dialog>
  )
}

export default RanchNotifications
