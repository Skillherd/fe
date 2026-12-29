import type { Ranch, RanchFields, Role } from '../ranch/ranch.ts'
import { currentUser } from '../ranch/ranch.ts'

export type RanchInvitation = {
  id: string
  ranch: RanchFields & Pick<Ranch, 'id'>
  invitedBy: { name: string, login: string }
  role: Role
  receivedAt: string
}

export const previewInvitations: readonly RanchInvitation[] = [
  {
    id: 'api-study-invitation',
    ranch: {
      id: 'api-study',
      name: 'API 스터디',
      description: 'API 설계와 코드 리뷰에 사용할 팀 공통 SKILL을 관리합니다.',
      repository: 'study-crew/api-study',
    },
    invitedBy: { name: '민지', login: 'minji-dev' },
    role: '팀원',
    receivedAt: '10분 전',
  },
  {
    id: 'frontend-team-invitation',
    ranch: {
      id: 'frontend-team',
      name: '프론트엔드 팀',
      description: '프론트엔드 구현, 접근성, 테스트 작성 규칙을 함께 정리합니다.',
      repository: 'study-crew/frontend',
    },
    invitedBy: { name: '지우', login: 'jiwoo-dev' },
    role: '관리자',
    receivedAt: '어제',
  },
]

export function joinInvitedRanch({ ranch, invitedBy, role }: RanchInvitation): Ranch {
  return {
    ...ranch,
    members: [
      { login: invitedBy.login, email: `${invitedBy.login}@example.com`, role: '관리자' },
      { login: currentUser, email: 'owner@example.com', role },
    ],
    skills: [],
  }
}
