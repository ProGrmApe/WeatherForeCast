import { CurrentWeather, DailyForecast, GeoLocation, TemperatureUnit } from '../types/weather'

export interface AppState {
  selectedLocation: GeoLocation | null
  currentWeather: CurrentWeather | null
  dailyForecast: DailyForecast[]
  unit: TemperatureUnit
}

const initialState: AppState = {
  selectedLocation: null,
  currentWeather: null,
  dailyForecast: [],
  unit: 'metric'
}

let state: AppState = { ...initialState }

export const getState = (): AppState => state

export const setSelectedLocation = (location: GeoLocation | null): void => {
  state = {
    ...state,
    selectedLocation: location
  }
}

export const setCurrentWeather = (weather: CurrentWeather | null): void => {
  state = {
    ...state,
    currentWeather: weather
  }
}

export const setDailyForecast = (forecast: DailyForecast[]): void => {
  state = {
    ...state,
    dailyForecast: forecast
  }
}

export const setUnit = (unit: TemperatureUnit): void => {
  state = {
    ...state,
    unit
  }
}

export const resetState = (): void => {
  state = { ...initialState }
}

