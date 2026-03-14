const path = require("path")
const { getDefaultConfig } = require("expo/metro-config")

const config = getDefaultConfig(__dirname)
const rootNodeModules = path.resolve(__dirname, "../../node_modules")

// Allow Metro to resolve packages hoisted to the workspace root
config.resolver.nodeModulesPaths = [
  ...(config.resolver.nodeModulesPaths ?? []),
  rootNodeModules,
]

config.watchFolders = [
  ...(config.watchFolders ?? []),
  rootNodeModules,
]

config.resolver.extraNodeModules = {
  ...(config.resolver.extraNodeModules ?? {}),
  react: path.join(rootNodeModules, "react"),
  "react/jsx-runtime": path.join(rootNodeModules, "react/jsx-runtime"),
  "react/jsx-dev-runtime": path.join(rootNodeModules, "react/jsx-dev-runtime"),
  "expo-symbols": path.join(rootNodeModules, "expo-symbols"),
  "expo-glass-effect": path.join(rootNodeModules, "expo-glass-effect"),
}

module.exports = config
