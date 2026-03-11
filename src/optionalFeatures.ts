import { fetchDailyForecast, getAllDistricts } from './api/weatherApiClient'
import { getState, setDailyForecast, setSelectedLocation, setUnit } from './state/appState'
import { TemperatureUnit } from './types/weather'
import { dom } from './ui/dom'
import { renderDailyForecast } from './ui/renderForecast'
import { renderStatus } from './ui/renderStatus'

const getUnitLabel = (unit: TemperatureUnit): string => {
  return unit === 'metric' ? 'C' : 'F'
}

const LOCAL_STORAGE_KEY_RECENT = 'weather_recent_locations'
const LOCAL_STORAGE_KEY_UNIT = 'weather_unit'

type StoredLocation = {
  name: string
  country: string
}

export const saveRecentLocation = (name: string, country: string): void => {
  const entry: StoredLocation = { name, country }
  const storedRaw = window.localStorage.getItem(LOCAL_STORAGE_KEY_RECENT)
  const existing = storedRaw ? (JSON.parse(storedRaw) as StoredLocation[]) : []

  const updated = [entry, ...existing.filter((item) => item.name !== name || item.country !== country)].slice(0, 5)

  window.localStorage.setItem(LOCAL_STORAGE_KEY_RECENT, JSON.stringify(updated))
}

export const loadRecentLocations = (): StoredLocation[] => {
  const storedRaw = window.localStorage.getItem(LOCAL_STORAGE_KEY_RECENT)
  if (!storedRaw) {
    return []
  }

  try {
    return JSON.parse(storedRaw) as StoredLocation[]
  } catch {
    return []
  }
}

export const saveUnitPreference = (unit: TemperatureUnit): void => {
  window.localStorage.setItem(LOCAL_STORAGE_KEY_UNIT, unit)
}

export const loadUnitPreference = (): TemperatureUnit | null => {
  const stored = window.localStorage.getItem(LOCAL_STORAGE_KEY_UNIT)

  if (stored === 'metric' || stored === 'imperial') {
    return stored
  }

  return null
}

export const applyUnitChange = async (unit: TemperatureUnit): Promise<void> => {
  const state = getState()

  if (!state.selectedLocation) {
    setUnit(unit)
    renderDailyForecast(state.dailyForecast, getUnitLabel(unit))
    saveUnitPreference(unit)
    return
  }

  try {
    renderStatus('loading', 'Updating units...')

    const dailyForecast = await fetchDailyForecast(state.selectedLocation, unit)

    setUnit(unit)
    setDailyForecast(dailyForecast)

    const updatedState = getState()
    const unitLabel = getUnitLabel(unit)

    renderDailyForecast(updatedState.dailyForecast, unitLabel)

    saveUnitPreference(unit)
    renderStatus('idle')
  } catch (error) {
    const errorMessage =
      typeof error === 'object' && error !== null && 'message' in error
        ? String((error as { message?: string }).message)
        : 'Unable to update units.'

    renderStatus('error', errorMessage)
  }
}

export const attachOptionalControls = (): void => {
  const mainContent = dom.getDailyForecastContainer().closest('main')
  if (!mainContent) return

  const toolbarContainer = document.createElement('div')
  toolbarContainer.className =
    'flex flex-wrap items-center justify-between gap-3 pb-3 text-sm text-gray-600'

  const unitToggle = document.createElement('div')
  unitToggle.className = 'inline-flex items-center gap-2'

  const unitLabel = document.createElement('span')
  unitLabel.textContent = 'Units'
  unitLabel.className = 'text-xs uppercase tracking-wide text-gray-500'

  const unitButtonsContainer = document.createElement('div')
  unitButtonsContainer.className = 'inline-flex rounded-md border border-gray-300 bg-white p-0.5'

  const createUnitButton = (label: string, unit: TemperatureUnit): HTMLButtonElement => {
    const button = document.createElement('button')
    button.type = 'button'
    button.textContent = `°${label}`
    button.className =
      'px-2 py-1 text-xs font-medium text-gray-600 hover:text-gray-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2'

    button.addEventListener('click', () => {
      void applyUnitChange(unit)
    })

    return button
  }

  const metricButton = createUnitButton('C', 'metric')
  const imperialButton = createUnitButton('F', 'imperial')

  unitButtonsContainer.appendChild(metricButton)
  unitButtonsContainer.appendChild(imperialButton)

  unitToggle.appendChild(unitLabel)
  unitToggle.appendChild(unitButtonsContainer)

  const recentContainer = document.createElement('div')
  recentContainer.className = 'flex flex-wrap items-center gap-2'

  const recentLabel = document.createElement('span')
  recentLabel.textContent = 'Recent'
  recentLabel.className = 'text-xs uppercase tracking-wide text-gray-500'

  recentContainer.appendChild(recentLabel)

  const recentLocations = loadRecentLocations()
  const districts = getAllDistricts()

  recentLocations.forEach((location) => {
    const matchingDistrict = districts.find(
      (d) => d.name.toLowerCase() === location.name.toLowerCase()
    )
    if (!matchingDistrict) return

    const button = document.createElement('button')
    button.type = 'button'
    button.textContent = location.name
    button.className =
      'rounded border border-gray-300 bg-white px-2 py-0.5 text-xs text-gray-600 hover:border-blue-500 hover:text-blue-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2'

    button.addEventListener('click', () => {
      const select = dom.getDistrictSelect()
      select.value = String(matchingDistrict.id)
      select.dispatchEvent(new Event('change', { bubbles: true }))
    })

    recentContainer.appendChild(button)
  })

  toolbarContainer.appendChild(unitToggle)
  toolbarContainer.appendChild(recentContainer)

  const statusEl = dom.getStatusMessage()
  if (statusEl?.parentElement) {
    statusEl.parentElement.insertBefore(toolbarContainer, statusEl)
  }
}

export const initializeOptionalFeatures = (): void => {
  const preferredUnit = loadUnitPreference()

  if (preferredUnit) {
    setUnit(preferredUnit)
  }

  attachOptionalControls()
}

