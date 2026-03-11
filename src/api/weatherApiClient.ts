import { CurrentWeather, DailyForecast, GeoLocation, TemperatureUnit } from '../types/weather'

// This module now returns **sample data only**.
// No external API calls or API keys are required.

const sampleLocations: GeoLocation[] = [
  { id: 1, name: 'Kuala Lumpur', country: 'MY', lat: 3.1390, lon: 101.6869 },
  { id: 2, name: 'Petaling Jaya', country: 'MY', lat: 3.1067, lon: 101.6056 },
  { id: 3, name: 'George Town', country: 'MY', lat: 5.4164, lon: 100.3327 },
  { id: 4, name: 'Johor Bahru', country: 'MY', lat: 1.4927, lon: 103.7414 },
  { id: 5, name: 'Ipoh', country: 'MY', lat: 4.5975, lon: 101.0901 }
]

const toUnit = (valueCelsius: number, unit: TemperatureUnit): number => {
  if (unit === 'metric') {
    return valueCelsius
  }

  return valueCelsius * (9 / 5) + 32
}

export const getAllDistricts = (): GeoLocation[] => {
  return [...sampleLocations]
}

export const getDistrictById = (id: number): GeoLocation | undefined => {
  return sampleLocations.find((loc) => loc.id === id)
}

export const searchCity = async (query: string): Promise<GeoLocation[]> => {
  const trimmed = query.trim().toLowerCase()

  if (!trimmed) {
    return Promise.resolve([])
  }

  const matches = sampleLocations.filter((location) =>
    location.name.toLowerCase().includes(trimmed)
  )

  if (matches.length) {
    return Promise.resolve(matches)
  }

  return Promise.resolve([sampleLocations[0]])
}

export const fetchCurrentWeather = async (location: GeoLocation, unit: TemperatureUnit): Promise<CurrentWeather> => {
  const baseTemperatures: Record<number, { temp: number; feelsLike: number; description: string; humidity: number; windSpeed: number; windDirection: number }> =
    {
      1: { temp: 32, feelsLike: 35, description: 'isolated thunderstorms', humidity: 72, windSpeed: 3, windDirection: 180 },
      2: { temp: 31, feelsLike: 34, description: 'scattered thunderstorms', humidity: 75, windSpeed: 4, windDirection: 200 },
      3: { temp: 30, feelsLike: 33, description: 'isolated rain', humidity: 78, windSpeed: 5, windDirection: 140 },
      4: { temp: 31, feelsLike: 34, description: 'partly cloudy', humidity: 70, windSpeed: 3, windDirection: 160 },
      5: { temp: 30, feelsLike: 33, description: 'isolated thunderstorms', humidity: 74, windSpeed: 4, windDirection: 190 }
    }

  const base = baseTemperatures[location.id] ?? baseTemperatures[1]

  const temperature = toUnit(base.temp, unit)
  const feelsLike = toUnit(base.feelsLike, unit)

  const current: CurrentWeather = {
    locationId: location.id,
    locationName: location.name,
    country: location.country,
    temperature,
    feelsLike,
    description: base.description,
    icon: '11d',
    humidity: base.humidity,
    windSpeed: unit === 'metric' ? base.windSpeed : base.windSpeed * 2.237,
    windDirection: base.windDirection
  }

  return Promise.resolve(current)
}

type DayForecastBase = {
  offset: number
  min: number
  max: number
  description: string
  morning: string
  afternoon: string
  night: string
}

export const fetchDailyForecast = async (location: GeoLocation, unit: TemperatureUnit): Promise<DailyForecast[]> => {
  const today = new Date()

  const baseDaily: DayForecastBase[] = [
    { offset: 0, min: 24, max: 34, description: 'Isolated thunderstorms', morning: 'No rain', afternoon: 'Isolated thunderstorms', night: 'Isolated rain' },
    { offset: 1, min: 24, max: 33, description: 'Isolated thunderstorms', morning: 'No rain', afternoon: 'Isolated thunderstorms', night: 'Isolated rain' },
    { offset: 2, min: 24, max: 34, description: 'Isolated thunderstorms', morning: 'No rain', afternoon: 'Isolated thunderstorms', night: 'No rain' },
    { offset: 3, min: 24, max: 33, description: 'Isolated rain', morning: 'No rain', afternoon: 'Isolated rain', night: 'Isolated rain' },
    { offset: 4, min: 24, max: 34, description: 'Isolated thunderstorms', morning: 'No rain', afternoon: 'Isolated thunderstorms', night: 'Isolated rain' },
    { offset: 5, min: 24, max: 33, description: 'Isolated rain', morning: 'No rain', afternoon: 'Isolated rain', night: 'No rain' },
    { offset: 6, min: 24, max: 34, description: 'Isolated thunderstorms', morning: 'No rain', afternoon: 'Isolated thunderstorms', night: 'Isolated rain' }
  ]

  const daily: DailyForecast[] = baseDaily.map((item) => {
    const date = new Date(today)
    date.setDate(today.getDate() + item.offset)

    return {
      locationId: location.id,
      date: date.toISOString(),
      minTemp: toUnit(item.min, unit),
      maxTemp: toUnit(item.max, unit),
      description: item.description,
      icon: '11d',
      morning: item.morning,
      afternoon: item.afternoon,
      night: item.night
    }
  })

  return Promise.resolve(daily)
}
