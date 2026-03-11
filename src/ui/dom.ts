const getElementById = <T extends HTMLElement>(id: string): T => {
  const element = document.getElementById(id)

  if (!element) {
    throw new Error(`Element with id "${id}" not found`)
  }

  return element as T
}

export const dom = {
  getDistrictSelect: (): HTMLSelectElement => getElementById<HTMLSelectElement>('district-select'),
  getLocationLabel: (): HTMLParagraphElement => getElementById<HTMLParagraphElement>('location-label'),
  getStatusMessage: (): HTMLParagraphElement => getElementById<HTMLParagraphElement>('status-message'),
  getDailyForecastContainer: (): HTMLDivElement => getElementById<HTMLDivElement>('daily-forecast'),
  clearElement: (element: HTMLElement): void => {
    element.innerHTML = ''
  }
}
