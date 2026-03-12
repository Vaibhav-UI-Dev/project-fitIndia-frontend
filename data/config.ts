"use client"

export type DataMode = 'mock' | 'api'

export interface DataConfig {
  mode: DataMode
  apiBaseUrl: string
}

const STORAGE_KEY = 'fitindia_data_config'

const defaultConfig: DataConfig = {
  mode: 'mock',
  apiBaseUrl: 'http://localhost:8000/api/v1'
}

export function getDataConfig(): DataConfig {
  if (typeof window === 'undefined') {
    return defaultConfig
  }
  
  try {
    const stored = localStorage.getItem(STORAGE_KEY)
    if (stored) {
      return JSON.parse(stored) as DataConfig
    }
  } catch {
    // Ignore parsing errors
  }
  
  return defaultConfig
}

export function setDataConfig(config: Partial<DataConfig>): DataConfig {
  const current = getDataConfig()
  const newConfig = { ...current, ...config }
  
  if (typeof window !== 'undefined') {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(newConfig))
  }
  
  return newConfig
}

export function getDataMode(): DataMode {
  return getDataConfig().mode
}

export function setDataMode(mode: DataMode): void {
  setDataConfig({ mode })
}

export function getApiBaseUrl(): string {
  return getDataConfig().apiBaseUrl
}

export function setApiBaseUrl(url: string): void {
  setDataConfig({ apiBaseUrl: url })
}
