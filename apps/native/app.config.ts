import path from "path"

import { config as loadEnv } from "dotenv"
import type { ExpoConfig } from "expo/config"

loadEnv({ path: path.resolve(__dirname, "../../.env.local") })

const config: ExpoConfig = {
  name: "analytics",
  slug: "analytics-native",
  scheme: "analytics",
  version: "1.0.0",
  orientation: "portrait",
  userInterfaceStyle: "automatic",
  web: {
    output: "server",
  },
  plugins: ["expo-router", "expo-image", "expo-secure-store"],
  experiments: {
    typedRoutes: true,
  },
  extra: {
    expoPublicSupabaseUrl: process.env.EXPO_PUBLIC_SUPABASE_URL ?? null,
    expoPublicSupabaseAnonKey: process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY ?? null,
    expoPublicApiUrl:
      process.env.EXPO_PUBLIC_API_URL ??
      process.env.EXPO_PUBLIC_API_BASE_URL ??
      process.env.EXPO_PUBLIC_APP_URL ??
      null,
  },
}

export default config
