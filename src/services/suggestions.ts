import fs from 'node:fs/promises'
import path from 'node:path'
import toml from 'toml'
import { load as yamlLoad } from 'js-yaml'
import type { CargoToml, PackageJson, PnpmWorkspaces } from '../types.js'

export default async function suggestions() {
  let suggests: string[] = []

  const paths = {
    npm: path.join(process.cwd(), 'package.json'),
    rust: path.join(process.cwd(), 'Cargo.toml'),
    pnpm: path.join(process.cwd(), 'pnpm-workspace.yaml')
  } as const

  const [npm, cargo, pnpm] = await Promise.allSettled([
    fs.readFile(paths.npm, { encoding: 'utf-8' }),
    fs.readFile(paths.rust, { encoding: 'utf-8' }),
    fs.readFile(paths.pnpm, { encoding: 'utf-8' })
  ])

  if (npm.status === 'fulfilled') {
    const pkg: PackageJson = JSON.parse(npm.value)
    if (Array.isArray(pkg.workspaces))
      suggests = [...suggests, ...pkg.workspaces]
  }

  if (pnpm.status === 'fulfilled') {
    const pw = yamlLoad(pnpm.value) as PnpmWorkspaces
    if (Array.isArray(pw.packages)) suggests = [...suggests, ...pw.packages]
  }

  if (cargo.status === 'fulfilled') {
    const cargoTml: CargoToml = toml.parse(cargo.value)
    if (
      typeof cargoTml.worspaces === 'object' &&
      Array.isArray(cargoTml.worspaces.members)
    )
      suggests = [...suggests, ...cargoTml.worspaces.members]
  }

  return [...new Set(suggests)]
}
