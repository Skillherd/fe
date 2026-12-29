import type { FormEvent } from 'react'
import Dialog from '../../components/Dialog.tsx'
import Icon from '../../components/Icon.tsx'
import type { RanchFields } from '../ranch/ranch.ts'
import './RanchDialog.css'

const exampleRepositories = ['skillherd/hackathon', 'skillherd/fe', 'skillherd/be']

type RanchDialogProps = {
  onCreate: (ranch: RanchFields) => void
  onDismiss: () => void
}

function RanchDialog({ onCreate, onDismiss }: RanchDialogProps) {
  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    onCreate({
      name: String(form.get('name')).trim(),
      description: String(form.get('description')).trim(),
      repository: String(form.get('repository')),
    })
  }

  return (
    <Dialog className="ranch-dialog" title="Ranch 생성" onDismiss={onDismiss}>
      <form onSubmit={handleSubmit}>
        <label className="dialog-field">
          Ranch 이름
          <input className="dialog-input" name="name" placeholder="예) 해커톤 프로젝트" required pattern=".*\S.*" />
        </label>
        <label className="dialog-field">
          설명 (선택)
          <textarea className="dialog-input" name="description" placeholder="이 Ranch에서 관리할 SKILL을 소개해 주세요." />
        </label>
        <label className="dialog-field ranch-repository">
          GitHub 저장소
          <span className="repository-select">
            <select className="dialog-input" name="repository" required defaultValue="" aria-describedby="repo-hint">
              <option value="" disabled>GitHub 저장소 선택</option>
              {exampleRepositories.map((repository) => (
                <option key={repository}>{repository}</option>
              ))}
            </select>
            <Icon name="down" size={16} />
          </span>
          <small id="repo-hint">미리보기에서는 예시 저장소를 사용합니다.</small>
        </label>
        <div className="dialog-actions">
          <button className="action" type="button" onClick={onDismiss}>취소</button>
          <button className="action primary" type="submit">생성</button>
        </div>
      </form>
    </Dialog>
  )
}

export default RanchDialog
