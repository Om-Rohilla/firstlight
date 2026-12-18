import { existsSync } from 'node:fs'
import { join, dirname } from 'node:path'
const nodeBin = dirname(process.execPath)

export function ghPath(): string {
  const candidates = ['/usr/bin/gh', '/opt/homebrew/bin/gh', '/usr/local/bin/gh']
  for (const candidate of candidates) {
    if (existsSync(candidate)) {
      return candidate
    }
  }
  throw new Error('BLOCKED: GitHub CLI not found in expected locations')
}

export const npmPath = join(nodeBin, 'npm')

export const toolPath = `${nodeBin}:/usr/bin:/bin`
