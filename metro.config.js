const { getDefaultConfig } = require("expo/metro-config");

const config = getDefaultConfig(__dirname);

// Bozuk npm geçici klasörlerini izleme (OneDrive / yarım kurulum)
config.resolver.blockList = [
  ...(config.resolver.blockList || []),
  /node_modules[\\/]@react-native-async-storage[\\/]\.async-storage-.*/,
];

module.exports = config;
