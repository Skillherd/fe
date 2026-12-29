import type { Directory, Entry } from '../skills/entries.ts'
import { currentUser } from '../ranch/ranch.ts'
import type { Ranch } from '../ranch/ranch.ts'

export type Analysis = {
  category: string
  purpose: string
  role: string
  secondary: string
  domain: string
  source: string
  reference?: string
  task: string
  branches: string[]
  detail?: string
  condition: string
  policy: string
  quote: string
}

type Example = Analysis & {
  name: string
  description: string
  author: string
  reference: string
}

// Figma의 검사 예시와 가져오기용 폴더가 같은 원문을 사용한다.
const examples: Example[] = [
  {
    name: 'java-code-style',
    author: currentUser,
    description: 'Java 코드 컨벤션',
    category: 'Java / API 구현',
    purpose: 'Java/Spring Boot의 조회·예외 처리 방식이 개발자마다 달라지는 문제를 줄이고, 팀이 일관된 구현 규칙을 따르도록 한다.',
    role: '코드 구현 규칙 수립',
    secondary: '기술 선택 · 예외 처리 표준화',
    domain: 'Java',
    source: 'SKILL.md:12–18',
    reference: 'references/query-policy.md:8–14',
    task: '복합 조건 조회를 팀의 공통 규칙에 맞게 구현한다.',
    branches: ['선택적 검색 조건을 Predicate로 조합한다.', '조회 조건의 조합 결과를 확인한다.'],
    detail: '값이 없는 검색 조건은 조합 대상에서 제외한다.',
    condition: '검색 조건이 2개 이상인 동적 조회 기능을 구현할 때',
    policy: '동적 조회는 Querydsl을 사용한다.',
    quote: '복합 조회 조건은 Querydsl로 조합하고, 선택적 조건은 Predicate로 분리한다.',
  },
  {
    name: 'test-code-style',
    author: 'team-member-01',
    description: '테스트 코드 작성 규칙',
    category: '테스트',
    purpose: '기능마다 테스트 구성과 검증 수준이 달라지는 문제를 줄이고, 성공·실패 시나리오를 일관된 형식으로 검증한다.',
    role: '테스트 작성 규칙 수립',
    secondary: '검증 시나리오 설계 · 테스트 명명',
    domain: '테스트',
    source: 'SKILL.md:10–16',
    reference: 'references/test-policy.md:5–11',
    task: '기능의 성공·실패 시나리오를 테스트로 검증한다.',
    branches: ['실패 조건별 검증 시나리오를 나눈다.', '성공 시나리오의 결과를 검증한다.'],
    detail: '잘못된 입력의 예외 응답을 검증한다.',
    condition: '새로운 기능을 추가하거나 기존 동작을 수정할 때',
    policy: 'JUnit 5와 given-when-then 형식으로 테스트를 작성한다.',
    quote: '각 기능의 성공과 실패 시나리오를 given-when-then으로 작성한다.',
  },
  {
    name: 'api-conventions',
    author: 'team-member-02',
    description: 'API 작성 규칙',
    category: 'Java / API 구현',
    purpose: 'API 구현 시 조회와 오류 응답이 서로 다른 형식으로 작성되는 문제를 줄이고, 클라이언트가 예측 가능한 응답을 받도록 한다.',
    role: 'API 구현 규칙 수립',
    secondary: '없음',
    domain: 'API',
    source: 'SKILL.md:9–15',
    reference: 'references/api-policy.md:4–10',
    task: 'API 조회와 오류 응답을 공통 형식으로 구현한다.',
    branches: ['요청 조건을 Specification으로 분리한다.', 'API 오류 응답을 공통 형식으로 반환한다.'],
    detail: '검색 조건의 조합 결과를 확인한다.',
    condition: '검색 API에서 조건별 조회 로직을 작성할 때',
    policy: '동적 조회는 JPA Specification으로 작성한다.',
    quote: '동적 검색 조건은 JPA Specification으로 표현한다.',
  },
]

function exampleDirectory(example: Example): Directory {
  const modified = Date.now()
  const content = [
    '# ' + example.name, example.purpose, '## 수행 규칙', example.task,
    ...example.branches, '## 근거', example.quote,
  ].join('\n\n')
  return {
    kind: 'skill',
    name: example.name,
    author: example.author,
    description: example.description,
    modified,
    children: [
      { kind: 'file', name: 'SKILL.md', content, modified },
      {
        kind: 'folder', name: 'references', modified,
        children: [{
          kind: 'file',
          name: example.reference.split('/')[1].split(':')[0],
          content: [example.condition, example.policy, example.quote].join('\n\n'),
          modified,
        }],
      },
    ],
  }
}

export function missingSkills(ranch: Ranch, personalSkills: Entry[]): Directory[] {
  const members = new Set(ranch.members.map((member) => member.login))
  const available = examples.filter((example) => members.has(example.author)).map(exampleDirectory)
  const own = personalSkills.filter((entry): entry is Directory => entry.kind === 'skill')
  const names = new Set(ranch.skills.map((skill) => skill.name))
  return [...own, ...available].filter((skill) => {
    if (names.has(skill.name)) return false
    names.add(skill.name)
    return true
  })
}

export function previewAnalysis(skill: Directory): Analysis {
  const example = examples.find((item) => item.name === skill.name && item.author === skill.author)
  if (example) return example

  const file = skill.children.find((item) => item.kind === 'file' && item.name === 'SKILL.md')
  const text = file?.kind === 'file' && typeof file.content === 'string' ? file.content.trim() : ''
  const purpose = skill.description || text.split('\n')[0] || skill.name
  return {
    category: '사용자 정의',
    purpose,
    role: '팀 규칙 적용',
    secondary: '없음',
    domain: '사용자 정의',
    source: file?.name ?? skill.name,
    task: purpose,
    branches: ['적용할 조건을 확인한다.', '작업 결과가 규칙에 맞는지 검토한다.'],
    condition: `${skill.name} 규칙이 필요한 작업을 할 때`,
    policy: purpose,
    quote: text.slice(0, 240) || purpose,
  }
}

export function previewMetrics(skills: Directory[]) {
  const names = new Set(skills.filter((skill) => skill.author).map((skill) => skill.name))
  const overlapping = names.has('java-code-style') && names.has('api-conventions')
  return [
    ['충돌되는 정책 탐지 개수', overlapping ? '1건' : '0건'],
    ['중복되는 정책 탐지 개수', overlapping ? '2건' : '0건'],
    ['이전 SKILL 개수', `${skills.length}개`],
    ['검사 이후 추천되는 SKILL 개수', `${skills.length - Number(overlapping)}개`],
  ]
}
