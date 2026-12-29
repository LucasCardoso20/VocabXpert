/**
 * O perfil "preview" gera um app de teste com o código embutido, que abre sem
 * o `npm start`. Ele instala ao lado do app de desenvolvimento e pode acessar
 * o backend local por HTTP, que o Android bloqueia por padrão.
 */
module.exports = ({ config }) => {
  if (process.env.EXPO_PUBLIC_APP_VARIANT !== 'preview') {
    return config;
  }

  return {
    ...config,
    name: 'VocabXpert Teste',
    android: { ...config.android, package: `${config.android.package}.preview` },
    plugins: [
      ...config.plugins,
      ['expo-build-properties', { android: { usesCleartextTraffic: true } }],
    ],
  };
};
