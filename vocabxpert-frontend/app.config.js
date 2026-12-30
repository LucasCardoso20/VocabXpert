/**
 * O perfil "preview" gera um app de teste com o código embutido, que abre sem
 * o `npm start`. Ele instala ao lado do app de desenvolvimento e usa o servidor
 * da internet, definido em eas.json.
 */
module.exports = ({ config }) => {
  if (process.env.EXPO_PUBLIC_APP_VARIANT !== 'preview') {
    return config;
  }

  return {
    ...config,
    name: 'VocabXpert Teste',
    android: { ...config.android, package: `${config.android.package}.preview` },
  };
};
