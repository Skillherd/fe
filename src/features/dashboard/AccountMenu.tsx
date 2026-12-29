import { useRef, useState } from 'react'
import Icon from '../../components/Icon.tsx'
import ProfileDialog from './ProfileDialog.tsx'
import SkillExplorer from '../skills/SkillExplorer.tsx'
import type { Entry } from '../skills/entries.ts'
import './AccountMenu.css'

type AccountMenuProps = {
  skills: Entry[]
  onSkillsChange: (entries: Entry[]) => void
}

function AccountMenu({ skills, onSkillsChange }: AccountMenuProps) {
  const menuRef = useRef<HTMLDivElement>(null)
  const [dialog, setDialog] = useState<'profile' | 'skills' | null>(null)

  function openDialog(name: 'profile' | 'skills') {
    menuRef.current?.hidePopover()
    setDialog(name)
  }

  return (
    <>
      <button className="profile-button" popoverTarget="account-menu" aria-label="사용자 메뉴">
        <Icon name="profile" size={22} />
      </button>
      <div className="account-menu" id="account-menu" popover="auto" ref={menuRef}>
        <button onClick={() => openDialog('profile')} aria-haspopup="dialog">
          <Icon name="profile" />기본 정보
        </button>
        <button onClick={() => openDialog('skills')} aria-haspopup="dialog">
          <Icon name="skills" />나만의 SKILL
        </button>
        <hr />
        <button onClick={() => window.location.assign('/')}>
          <Icon name="logout" />로그아웃
        </button>
      </div>
      {dialog === 'profile' && <ProfileDialog onDismiss={() => setDialog(null)} />}
      {dialog === 'skills' && (
        <SkillExplorer skills={skills} onChange={onSkillsChange} onDismiss={() => setDialog(null)} />
      )}
    </>
  )
}

export default AccountMenu
