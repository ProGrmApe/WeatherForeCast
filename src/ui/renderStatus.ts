import { dom } from './dom'

export type StatusKind = 'idle' | 'loading' | 'error' | 'info'

export const renderStatus = (kind: StatusKind, message?: string): void => {
  const statusElement = dom.getStatusMessage()

  if (kind === 'idle') {
    statusElement.textContent = ''
    statusElement.className = 'min-h-[1.5rem] text-sm text-slate-400'
    return
  }

  if (kind === 'loading') {
    statusElement.textContent = message ?? 'Loading weather data...'
    statusElement.className = 'min-h-[1.5rem] text-sm text-sky-400'
    return
  }

  if (kind === 'error') {
    statusElement.textContent = message ?? 'Something went wrong while loading weather data.'
    statusElement.className = 'min-h-[1.5rem] text-sm text-rose-400'
    return
  }

  statusElement.textContent = message ?? ''
  statusElement.className = 'min-h-[1.5rem] text-sm text-slate-300'
}

