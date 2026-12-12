// Google Maps key for Android (free tier). Set GOOGLE_MAPS_API_KEY in the EAS build environment.
module.exports = ({ config }) => ({
  ...config,
  android: { ...config.android, config: { googleMaps: { apiKey: process.env.GOOGLE_MAPS_API_KEY ?? '' } } },
});
