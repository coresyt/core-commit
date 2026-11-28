import { Command } from 'commander'
import actionCommit from '../actions/commit.js'

const commit = new Command('commit')

commit.description('Make a commit')
commit.option(
  '--ftas, --files-to-add-staged',
  'Ignore files not staged for continue commit',
  false
)
commit.action((args) => actionCommit(args))

export default commit
