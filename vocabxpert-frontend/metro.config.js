const { getDefaultConfig } = require('expo/metro-config');

const { withBundleDelivery } = require('./scripts/bundleDelivery');

const config = getDefaultConfig(__dirname);

config.server.enhanceMiddleware = withBundleDelivery;

module.exports = config;
