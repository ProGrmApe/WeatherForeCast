import { DailyForecast } from '../types/weather'
import { dom } from './dom'

const formatDateLabel = (isoDate: string): string => {
  const date = new Date(isoDate)
  const d = date.getDate()
  const m = date.getMonth() + 1
  const day = d < 10 ? '0' + d : String(d)
  const month = m < 10 ? '0' + m : String(m)
  const year = date.getFullYear()
  const weekday = date.toLocaleDateString(undefined, { weekday: 'long' })
  return `${day}/${month}/${year} ${weekday}`
}

const formatTemperature = (value: number, unitLabel: string): string => {
  const rounded = Math.round(value)
  return `${rounded}°${unitLabel}`
}

const getWeatherIconSvg = (description: string): string => {
  const hasThunder = description.toLowerCase().includes('thunderstorm')
  const hasRain = description.toLowerCase().includes('rain') || hasThunder
  if (hasThunder || hasRain) {
    return `<svg class="h-10 w-10 text-amber-500" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
      <path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z"/>
    </svg>`
  }
  return `<svg class="h-10 w-10 text-gray-500" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
    <path d="M19.35 10.04C18.67 6.59 15.64 4 12 4 9.11 4 6.6 5.64 5.35 8.04 2.34 8.36 0 10.91 0 14c0 3.31 2.69 6 6 6h13c2.76 0 5-2.24 5-5 0-2.64-2.05-4.78-4.65-4.96z"/>
  </svg>`
}

export const renderDailyForecast = (forecast: DailyForecast[], unitLabel: string): void => {
  const container = dom.getDailyForecastContainer()
  dom.clearElement(container)

  if (!forecast.length) {
    container.innerHTML =
      '<p class="p-6 text-sm text-gray-500">No forecast available yet. Select a district above.</p>'
    return
  }

  const cardsHtml = forecast
    .map((day) => {
      const dateLabel = formatDateLabel(day.date)
      const iconSvg = getWeatherIconSvg(day.description)
      const morning = day.morning ?? 'N/A'
      const afternoon = day.afternoon ?? day.description
      const night = day.night ?? 'N/A'

      return `
        <article class="flex flex-col gap-4 border-b border-gray-200 p-4 last:border-b-0 sm:flex-row sm:items-center sm:gap-6" role="article" aria-label="Forecast for ${dateLabel}">
          <div class="min-w-[140px] shrink-0">
            <time datetime="${day.date}" class="text-sm font-medium text-gray-800">${dateLabel}</time>
          </div>
          <div class="flex shrink-0 items-center gap-3">
            <div class="flex h-12 w-12 items-center justify-center" aria-hidden="true">
              ${iconSvg}
            </div>
            <span class="text-sm capitalize text-gray-700">${day.description}</span>
          </div>
          <div class="flex-1 space-y-1 text-sm text-gray-600">
            <p>Morning: ${morning}</p>
            <p>Afternoon: ${afternoon}</p>
            <p>Night: ${night}</p>
            <p class="pt-1 font-medium text-gray-800">
              Min: ${formatTemperature(day.minTemp, unitLabel)} | Max: ${formatTemperature(day.maxTemp, unitLabel)}
            </p>
          </div>
        </article>
      `
    })
    .join('')

  container.innerHTML = cardsHtml
}
