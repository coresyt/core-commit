import { program } from 'commander'
import pkg from '../package.json' with { type: 'json' }
import commit from './commands/commit.js'
import printError from './services/error.js'
import pc from 'picocolors'

;(async () => {
  program
    .name('core-commit')
    .description('Gestor de tareas por línea de comandos')
    .version(String(pkg.version))
    .showHelpAfterError('(use --help to see the options)')
    .addCommand(commit)

  try {
    await program.parseAsync(process.argv)
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err)
    err instanceof Error && console.log(err.cause)
    printError(pc.red(`Error: ${message}\n`))
  }
})()
