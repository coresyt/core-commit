import { simpleGit } from 'simple-git'

const git = simpleGit(process.cwd(), { strict: true })

export async function gitStatus() {
  const { staged, not_added, deleted, modified, created } = await git.status()

  return {
    countStaged: staged.length,
    deleted,
    staged,
    modified,
    created,
    notAdded: not_added,
    countNotAdded: not_added.length
  }
}

export async function gitAdd(files: string[]) {
  const st = await git.add(files)

  return st
}

export async function gitCommit(msg: string) {
  const st = await git.commit(msg)
  const s = Object.values(st.summary).reduce((p) => p + 1, 0)
  if (s === 0) return false

  return true
}
