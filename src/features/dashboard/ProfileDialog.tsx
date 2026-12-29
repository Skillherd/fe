import Dialog from '../../components/Dialog.tsx'
import './ProfileDialog.css'

const profile = [
  ['프로필 주소', 'github.com/github-user'],
  ['공개 이메일', '비공개'],
  ['소개', '미설정'],
  ['소속', '미설정'],
  ['위치', '미설정'],
  ['GitHub 가입일', 'YYYY-MM-DD'],
]

type ProfileDialogProps = {
  onDismiss: () => void
}

function ProfileDialog({ onDismiss }: ProfileDialogProps) {
  return (
    <Dialog className="profile-dialog" title="기본 정보" onDismiss={onDismiss}>
      <div className="profile-summary">
        <span className="profile-image" aria-hidden="true" />
        <div>
          <h3>사용자 이름</h3>
          <p>@github-user</p>
        </div>
      </div>
      <p>GitHub에 등록된 기본 정보예요. 조회만 할 수 있어요.</p>
      <dl>
        {profile.map(([label, value]) => (
          <div key={label}>
            <dt>{label}</dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>
      <p>공개되지 않았거나 등록되지 않은 정보는 표시되지 않아요.</p>
    </Dialog>
  )
}

export default ProfileDialog
