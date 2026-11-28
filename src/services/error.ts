export default function printError(message: string) {
  process.stderr.write(message)
  process.exitCode = 1
}
