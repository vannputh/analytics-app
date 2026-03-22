function safeParseUrl(rawUrl: string | null | undefined) {
  if (!rawUrl) {
    return null
  }

  try {
    return new URL(rawUrl)
  } catch {
    return null
  }
}

export function normalizeBaseUrl(rawBaseUrl: string) {
  return rawBaseUrl.endsWith("/") ? rawBaseUrl.slice(0, -1) : rawBaseUrl
}

function isPrivateIpv4Address(hostname: string) {
  if (/^127\./.test(hostname)) return true
  if (/^10\./.test(hostname)) return true
  if (/^192\.168\./.test(hostname)) return true

  const parts = hostname.split(".").map((part) => Number(part))
  if (parts.length !== 4 || parts.some((part) => !Number.isInteger(part))) {
    return false
  }

  return parts[0] === 172 && parts[1] >= 16 && parts[1] <= 31
}

export function isLocalDevelopmentHostname(hostname: string) {
  return (
    hostname === "localhost" ||
    hostname === "::1" ||
    hostname.endsWith(".local") ||
    isPrivateIpv4Address(hostname)
  )
}

export function shouldPreferExpoDevServerBaseUrl({
  configuredApiBaseUrl,
  expoDevServerBaseUrl,
  isDev,
}: {
  configuredApiBaseUrl: string | null
  expoDevServerBaseUrl: string | null
  isDev: boolean
}) {
  if (!isDev || !expoDevServerBaseUrl) {
    return false
  }

  if (!configuredApiBaseUrl) {
    return true
  }

  if (configuredApiBaseUrl.includes("supabase.co")) {
    return true
  }

  return false
}

export function resolveApiBaseUrl({
  browserBaseUrl,
  configuredApiBaseUrl,
  expoDevServerBaseUrl,
  isDev,
}: {
  browserBaseUrl: string | null
  configuredApiBaseUrl: string | null
  expoDevServerBaseUrl: string | null
  isDev: boolean
}) {
  if (browserBaseUrl && configuredApiBaseUrl?.includes("supabase.co")) {
    return normalizeBaseUrl(browserBaseUrl)
  }

  if (
    shouldPreferExpoDevServerBaseUrl({
      configuredApiBaseUrl,
      expoDevServerBaseUrl,
      isDev,
    })
  ) {
    return expoDevServerBaseUrl ? normalizeBaseUrl(expoDevServerBaseUrl) : null
  }

  if (!configuredApiBaseUrl) {
    if (browserBaseUrl) {
      return normalizeBaseUrl(browserBaseUrl)
    }

    if (expoDevServerBaseUrl) {
      return normalizeBaseUrl(expoDevServerBaseUrl)
    }
  }

  if (!configuredApiBaseUrl) {
    return null
  }

  return normalizeBaseUrl(configuredApiBaseUrl)
}
