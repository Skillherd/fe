import type { FormEvent } from 'react'
import Dialog from '../../components/Dialog.tsx'
import type { Ranch } from '../ranch/ranch.ts'

type RanchActionDialogProps = {
  action: 'rename' | 'delete'
  ranch: Ranch
  onConfirm: (name: string) => void
  onDismiss: () => void
}

function RanchActionDialog({ action, ranch, onConfirm, onDismiss }: RanchActionDialogProps) {
  const deleting = action === 'delete'

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    onConfirm(deleting ? ranch.name : String(form.get('name')).trim())
  }

  return (
    <Dialog
      title={deleting ? '정말로 삭제하겠습니까?' : 'Ranch 수정'}
      className="ranch-action-dialog"
      onDismiss={onDismiss}
    >
      <form onSubmit={handleSubmit}>
        {deleting ? (
          <strong>{ranch.name}</strong>
        ) : (
          <label className="dialog-field">
            Ranch 이름
            <input className="dialog-input" name="name" pattern=".*\S.*" required defaultValue={ranch.name} />
          </label>
        )}
        <div className="dialog-actions">
          <button type="button" className="action" onClick={onDismiss}>취소</button>
          <button type="submit" className={deleting ? 'action danger' : 'action primary'}>
            {deleting ? '삭제' : '저장'}
          </button>
        </div>
      </form>
    </Dialog>
  )
}

export default RanchActionDialog
