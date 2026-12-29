import type { Directory } from '../skills/entries.ts'

export type Role = '관리자' | '팀원'

export type Member = {
  login: string
  email: string
  role: Role
}

export type RanchFields = {
  name: string
  description: string
  repository: string
}

export type Ranch = RanchFields & {
  id: string
  members: Member[]
  skills: Directory[]
  inspectionStartedAt?: number
}

export const currentUser = 'ranch-owner'

export const contributors: Member[] = [
  { login: 'team-member-01', email: 'team01@example.com', role: '팀원' },
  { login: 'team-member-02', email: 'team02@example.com', role: '팀원' },
  { login: 'new-member-01', email: 'member@example.com', role: '팀원' },
  { login: 'new-member-02', email: 'member@example.org', role: '팀원' },
]

export function createRanch(fields: RanchFields): Ranch {
  return {
    ...fields,
    id: crypto.randomUUID(),
    members: [
      { login: currentUser, email: 'owner@example.com', role: '관리자' },
      ...contributors.slice(0, 2),
    ],
    skills: [],
  }
}

export function findCandidates(query: string, members: Member[]) {
  const term = query.trim().toLowerCase()
  if (!term) return []
  const matches = contributors.filter((user) => user.email.includes(term) || user.login.includes(term))
  if (!matches.length && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(term)) {
    matches.push({ login: term.split('@')[0], email: term, role: '팀원' })
  }
  return matches.filter((user) => !members.some((member) => member.email === user.email))
}
