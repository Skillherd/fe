type EntryBase = {
  name: string
  modified: number
}

export type Directory = EntryBase & {
  kind: 'skill' | 'folder'
  description?: string
  author?: string
  children: Entry[]
}

export type TextFile = EntryBase & {
  kind: 'file'
  content: string | File
}

export type Entry = Directory | TextFile

export type Task =
  | { type: 'create', kind: Entry['kind'] }
  | { type: 'import' }
  | { type: 'rename' | 'delete', entry: Entry }

export function directoryAt(entries: Entry[], path: string[]): Entry[] {
  for (const name of path) {
    const directory = entries.find((entry) => entry.name === name)
    if (!directory || directory.kind === 'file') return []
    entries = directory.children
  }
  return entries
}

export function replaceDirectory(entries: Entry[], path: string[], next: Entry[]): Entry[] {
  if (path.length === 0) return next

  const [name, ...rest] = path
  return entries.map((entry) => {
    if (entry.name !== name || entry.kind === 'file') return entry
    return { ...entry, children: replaceDirectory(entry.children, rest, next) }
  })
}

export function importDirectory(files: FileList): Directory {
  const modified = Date.now()
  const root: Directory = {
    kind: 'skill',
    name: files[0].webkitRelativePath.split('/')[0],
    modified,
    children: [],
  }
  const folders = new Map<string, Directory>()
  for (const file of files) {
    const parts = file.webkitRelativePath.split('/')
    let parent = root
    let path = ''
    for (const name of parts.slice(1, -1)) {
      path += `/${name}`
      let folder = folders.get(path)
      if (!folder) {
        folder = { kind: 'folder', name, modified, children: [] }
        folders.set(path, folder)
        parent.children.push(folder)
      }
      parent = folder
    }
    parent.children.push({ kind: 'file', name: file.name, modified, content: file })
  }
  return root
}
