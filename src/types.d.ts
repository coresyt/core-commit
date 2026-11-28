export interface PackageJson {
  workspaces?: string[]
}

export interface PnpmWorkspaces {
  packages?: string[]
}

export interface CargoToml {
  worspaces?: {
    members?: string[]
  }
}
