const path = require("path")
const { getDefaultConfig } = require("expo/metro-config")

const config = getDefaultConfig(__dirname)
const rootNodeModules = path.resolve(__dirname, "../../node_modules")

config.resolver.extraNodeModules = {
  ...(config.resolver.extraNodeModules ?? {}),
  react: path.join(rootNodeModules, "react"),
  "react/jsx-runtime": path.join(rootNodeModules, "react/jsx-runtime"),
  "react/jsx-dev-runtime": path.join(rootNodeModules, "react/jsx-dev-runtime"),
}

module.exports = config
