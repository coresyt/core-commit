import ora from 'ora'
import pc from 'picocolors'
import prompts from 'prompts'
import { gitAdd, gitCommit, gitStatus } from '../services/git.js'
import printError from '../services/error.js'
import { FileState, TypeOfCommits } from '../constants.js'
import suggestions from '../services/suggestions.js'

type StagedCandidate = {
  state: FileState
  path: string
  formatted: string
}

function getUniqueChangedFiles(
  status: Awaited<ReturnType<typeof gitStatus>>
): StagedCandidate[] {
  const seen = new Set<string>()
  const raw: [FileState, string][] = [
    ...status.notAdded.map((na): [FileState, string] => [FileState.NA, na]),
    ...status.created.map((c): [FileState, string] => [FileState.C, c]),
    ...status.modified.map((m): [FileState, string] => [FileState.M, m]),
    ...status.deleted.map((d): [FileState, string] => [FileState.D, d])
  ]

  return raw
    .filter(([, filePath]) => {
      if (seen.has(filePath) || status.staged.includes(filePath)) return false
      seen.add(filePath)
      return true
    })
    .map(([state, filePath]) => {
      const label = `${pc.bold(state)} ${filePath}`
      const formatted =
        state === FileState.D
          ? pc.red(label)
          : state === FileState.M
            ? pc.yellow(label)
            : pc.green(label)

      return { state, path: filePath, formatted }
    })
}

export default async function actionCommit(args: {
  filesToAddStaged: boolean
}) {
  const { filesToAddStaged } = args
  console.log(`${pc.blue('Current directory is:')} ${process.cwd()}`)

  const spinner = ora('Checking staged files...').start()
  let status = await gitStatus()

  if (status.countStaged === 0) {
    spinner.fail(pc.red('No staged files found'))
  } else {
    spinner.succeed()
  }

  const candidates = getUniqueChangedFiles(status)

  if (status.countStaged <= 0 && !filesToAddStaged) {
    const error = pc.red(
      `${pc.bold('Error: There are no files staged!')}\n` +
        `${status.notAdded.join(', ')}\n` +
        `${pc.bold('You can try using the --ftas or --file-to-add-staged option')}\n`
    )
    return printError(error)
  }

  if (filesToAddStaged) {
    if (candidates.length === 0) {
      return printError(
        pc.yellow('No unstaged or modified files available to add.')
      )
    }

    const { filesToAdded, sure } = await prompts([
      {
        type: 'multiselect',
        name: 'filesToAdded',
        message: 'Select files to add to staging',
        min: 1,
        max: candidates.length,
        choices: candidates.map((c) => ({
          title: c.formatted,
          value: c.path
        }))
      },
      {
        type: 'confirm',
        name: 'sure',
        message: 'Are you sure?',
        initial: true
      }
    ])

    if (!sure) {
      return printError(pc.yellow('Exit. Aborting...'))
    }

    if (!filesToAdded || filesToAdded.length === 0) {
      return printError(pc.yellow('No files selected. Aborting.'))
    }

    spinner.start('Saving the staged files...')

    const addError = await gitAdd(filesToAdded)

    if (addError.length > 0) {
      spinner.fail()
      return printError(`${pc.red(addError)}\n`)
    }

    spinner.succeed()
  }

  status = await gitStatus()

  console.log('Staged files:')
  console.log(pc.green(status.staged.map((s) => pc.bold(s)).join(', ')))

  const packageSuggestions = await suggestions()

  const results = await prompts([
    {
      type: 'select',
      name: 'commitType',
      message: 'Type of commit',
      choices: Object.values(TypeOfCommits).map((t) => ({ title: t, value: t }))
    },
    {
      type: 'text',
      name: 'package',
      message: 'Name of package or directory',
      choices: packageSuggestions.map((p) => ({ title: p, value: p })),
      min: 1,
      onState(state) {
        const query = (state.value || '').trim().toLowerCase()
        const coincidences = query
          ? packageSuggestions.filter((s) => s.toLowerCase().includes(query))
          : packageSuggestions

        const preview = coincidences.length
          ? ` (Suggests: ${coincidences.slice(0, 3).join(', ')})`
          : ''
        this.message = `Write your stack ${preview}`
      }
    },
    {
      type: 'text',
      name: 'commitName',
      message: 'Name of commit',
      validate: (cm) => cm.length > 0
    },
    {
      type: 'text',
      name: 'commitDesc',
      message: 'Description of commit'
    },
    {
      type: 'text',
      name: 'commitBC',
      message: pc.red('Breaking Changes?')
    }
  ])

  const commitMessage: string[] = []
  commitMessage.push(
    `${results.commitType}(${results.package}): ${results.commitName}`
  )

  if (results.commitDesc.length > 0) {
    commitMessage.push('')
    commitMessage.push(results.commitDesc)
  }

  if (results.commitBC.length > 0) {
    commitMessage.push('')
    commitMessage.push('BREAKING CHANGES:')
    commitMessage.push(results.commitBC)
  }

  console.clear()
  console.log(pc.green('The commit would look like'))
  console.log(pc.green(commitMessage.join('\n')))

  const { sure } = await prompts({
    type: 'confirm',
    name: 'sure',
    message: 'Are you sure do this commit?'
  })

  if (!sure) {
    return printError(pc.yellow('Aborting...'))
  }
  spinner.start('Doing the commit...')

  const isCommitedSuccessfully = await gitCommit(commitMessage.join('\n'))

  if (!isCommitedSuccessfully) {
    return printError(pc.red('Error in doing the commit'))
  }

  spinner.succeed()
}
