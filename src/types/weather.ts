export type TemperatureUnit = 'metric' | 'imperial'

export interface GeoLocation {
  id: number
  name: string
  country: string
  lat: number
  lon: number
}

export interface CurrentWeather {
  locationId: number
  locationName: string
  country: string
  temperature: number
  feelsLike: number
  description: string
  icon: string
  humidity: number
  windSpeed: number
  windDirection: number
}

export interface DailyForecast {
  locationId: number
  date: string
  minTemp: number
  maxTemp: number
  description: string
  icon: string
  morning?: string
  afternoon?: string
  night?: string
}

export interface WeatherApiError {
  message: string
}


