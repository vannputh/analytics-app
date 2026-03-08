import { getApiBaseUrl as getConfiguredApiBaseUrl } from "./config"

export function getApiBaseUrl() {
  const baseUrl = getConfiguredApiBaseUrl()

  if (!baseUrl) {
    throw new Error(
      "Missing EXPO_PUBLIC_API_BASE_URL (or EXPO_PUBLIC_APP_URL) for Expo API requests.",
    )
  }

  return baseUrl
}

export function buildApiUrl(path: string) {
  const baseUrl = getApiBaseUrl()
  return `${baseUrl}${path.startsWith("/") ? path : `/${path}`}`
}
