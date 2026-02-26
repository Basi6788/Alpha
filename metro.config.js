const { getDefaultConfig } = require('expo/metro-config');
const { withNativeWind } = require('nativewind/metro');

const config = getDefaultConfig(__dirname);

// Sirf android platform ko allow karein
config.resolver.platforms = ['android'];

module.exports = withNativeWind(config, { input: './global.css' });

