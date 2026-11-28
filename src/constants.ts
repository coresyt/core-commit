export const TypeOfCommits = {
  chore: 'chore',
  fix: 'fix',
  feat: 'feat',
  refactor: 'refactor',
  perf: 'perf',
  docs: 'docs'
} as const

export const enum FileState {
  M = 'M',
  C = '+',
  D = '-',
  NA = 'Untracked'
}
