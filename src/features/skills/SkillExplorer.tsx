import { useState } from 'react'
import Dialog from '../../components/Dialog.tsx'
import { directoryAt, replaceDirectory } from './entries.ts'
import type { Entry, Task, TextFile } from './entries.ts'
import EntryList from './EntryList.tsx'
import EntryDialog from './EntryDialog.tsx'
import FileEditor from './FileEditor.tsx'
import './SkillExplorer.css'

type SkillExplorerProps = {
  skills: Entry[]
  ranchName?: string
  initialFolder?: string
  onChange: (skills: Entry[]) => void
  onDismiss: () => void
}

function SkillExplorer({ skills, ranchName, initialFolder, onChange, onDismiss }: SkillExplorerProps) {
  const [path, setPath] = useState<string[]>(initialFolder ? [initialFolder] : [])
  const [task, setTask] = useState<Task | null>(null)
  const [editing, setEditing] = useState<TextFile | null>(null)
  const entries = directoryAt(skills, path)

  function updateEntries(next: Entry[]) {
    onChange(replaceDirectory(skills, path, next))
    setTask(null)
    setEditing(null)
  }

  function openEntry(entry: Entry) {
    if (entry.kind === 'file') {
      setEditing(entry)
    } else {
      setPath([...path, entry.name])
    }
  }

  return (
    <Dialog className="skill-explorer" title={ranchName ? 'Ranch 공통 SKILL' : '나만의 SKILL'} onDismiss={onDismiss}>
      {editing ? (
        <FileEditor
          file={editing}
          path={path}
          onSave={(file) => updateEntries(entries.map((entry) => entry === editing ? file : entry))}
          onCancel={() => setEditing(null)}
        />
      ) : (
        <EntryList
          path={path}
          ranchName={ranchName}
          entries={entries}
          activeEntry={task && 'entry' in task ? task.entry : undefined}
          onOpen={openEntry}
          onParent={() => path.length ? setPath(path.slice(0, -1)) : onDismiss()}
          onTask={setTask}
        />
      )}
      {task && (
        <EntryDialog
          task={task}
          entries={entries}
          onChange={updateEntries}
          onDismiss={() => setTask(null)}
        />
      )}
    </Dialog>
  )
}

export default SkillExplorer
