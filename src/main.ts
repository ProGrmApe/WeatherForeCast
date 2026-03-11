import { fetchDailyForecast, getDistrictById, getAllDistricts } from './api/weatherApiClient'
import { getState, resetState, setCurrentWeather, setDailyForecast, setSelectedLocation } from './state/appState'
import { TemperatureUnit } from './types/weather'
import { dom } from './ui/dom'
import { renderDailyForecast } from './ui/renderForecast'
import { renderStatus } from './ui/renderStatus'
import { initializeOptionalFeatures, saveRecentLocation } from './optionalFeatures'

const getUnitLabel = (unit: TemperatureUnit): string => {
  return unit === 'metric' ? 'C' : 'F'
}

const updateLocationLabel = (locationName: string): void => {
  const label = dom.getLocationLabel()
  label.textContent = `Location: ${locationName}`
}

const loadForecastForDistrict = async (locationId: number): Promise<void> => {
  const location = getDistrictById(locationId)

  if (!location) {
    renderStatus('error', 'District not found.')
    return
  }

  renderStatus('loading', `Loading forecast for ${location.name}...`)

  try {
    resetState()
    setSelectedLocation(location)
    setCurrentWeather(null)

    const unit: TemperatureUnit = 'metric'
    const dailyForecast = await fetchDailyForecast(location, unit)

    setDailyForecast(dailyForecast)

    const state = getState()
    const unitLabel = getUnitLabel(unit)

    updateLocationLabel(location.name)
    renderDailyForecast(state.dailyForecast, unitLabel)
    saveRecentLocation(location.name, location.country)
    renderStatus('idle')
  } catch (error) {
    const errorMessage =
      typeof error === 'object' && error !== null && 'message' in error
        ? String((error as { message?: string }).message)
        : 'Unable to load weather data.'

    renderStatus('error', errorMessage)
  }
}

const handleDistrictChange = (event: Event): void => {
  const select = event.target as HTMLSelectElement
  const locationId = parseInt(select.value, 10)

  if (Number.isNaN(locationId)) {
    return
  }

  void loadForecastForDistrict(locationId)
}

const populateDistrictDropdown = (): void => {
  const select = dom.getDistrictSelect()
  const districts = getAllDistricts()

  select.innerHTML = districts
    .map(
      (d) =>
        `<option value="${d.id}" ${d.id === 1 ? 'selected' : ''}>${d.name}</option>`
    )
    .join('')
}

const initialize = (): void => {
  populateDistrictDropdown()

  const districtSelect = dom.getDistrictSelect()
  districtSelect.addEventListener('change', handleDistrictChange)

  const state = getState()
  const unitLabel = getUnitLabel(state.unit)

  if (state.selectedLocation) {
    updateLocationLabel(state.selectedLocation.name)
    renderDailyForecast(state.dailyForecast, unitLabel)
  } else {
    updateLocationLabel('Kuala Lumpur')
    void loadForecastForDistrict(1)
  }

  renderStatus('idle')
  initializeOptionalFeatures()
}

document.addEventListener('DOMContentLoaded', () => {
  initialize()
})
