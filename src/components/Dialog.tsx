import { useContext, useId, useLayoutEffect, useRef } from 'react'
import type { ReactNode } from 'react'
import HomeLink from './HomeLink.tsx'
import Icon from './Icon.tsx'
import { DialogHeaderActions } from './dialogHeaderActions.ts'
import './Dialog.css'

type DialogProps = {
  className: string
  title: string
  children: ReactNode
  onDismiss: () => void
}

function Dialog({ className, title, children, onDismiss }: DialogProps) {
  const titleId = useId()
  const dialogRef = useRef<HTMLDialogElement>(null)
  const headerActions = useContext(DialogHeaderActions)

  useLayoutEffect(() => {
    const dialog = dialogRef.current!
    dialog.showModal()
    dialog.querySelector<HTMLInputElement>('input:read-write')?.focus({ preventScroll: true })
    return () => dialog.close()
  }, [])

  return (
    <dialog
      ref={dialogRef}
      className="dialog-overlay"
      aria-labelledby={titleId}
      onCancel={(event) => {
        event.preventDefault()
        event.stopPropagation()
        onDismiss()
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget) onDismiss()
      }}
    >
      <div className={`dialog ${className}`}>
        <div className="dialog-heading">
          <h2 id={titleId}>{title}</h2>
          <button className="dialog-close" type="button" aria-label={`${title} 닫기`} onClick={onDismiss}>
            <Icon name="close" size={22} />
          </button>
        </div>
        {children}
      </div>
      {/* Native modal dialogs make the page header inert. */}
      <HomeLink />
      {headerActions && <div className="dialog-header-actions">{headerActions}</div>}
    </dialog>
  )
}

export default Dialog
