/**
 * Entrega do código do app ao celular em desenvolvimento.
 *
 * A barra "Bundling 100%" fica na tela até o celular receber o app inteiro, e
 * ele espera sem limite de tempo. Se a conexão cai no meio, o React Native engole o
 * erro e a tela não sai dali. O Expo comprime esse envio, exceto no formato
 * multipart/mixed, justamente o que o celular pede.
 *
 * Aqui o envio é comprimido (cerca de 8 MB viram 1,5 MB) e o terminal avisa
 * quando o app abriu ou quando ficou preso no caminho.
 */
const zlib = require('node:zlib');

const OPEN_TIMEOUT_MS = 30_000;

/** Envios ainda sem confirmação de abertura, por endereço do celular. */
const waiting = new Map();
const watchedServers = new WeakSet();

function isAppBundleRequest(req) {
  const pathname = (req.url ?? '').split('?')[0];

  return (
    req.method === 'GET' &&
    pathname.endsWith('.bundle') &&
    req.headers.accept === 'multipart/mixed'
  );
}

function compress(res) {
  const write = res.write;
  const end = res.end;
  const gzip = zlib.createGzip({ level: 4 });

  res.setHeader('Content-Encoding', 'gzip');

  res.write = (chunk, encoding, callback) => {
    const canContinue = gzip.write(chunk, encoding, callback);
    // Sem isso, a porcentagem ficaria retida até o fim.
    gzip.flush(zlib.constants.Z_SYNC_FLUSH);
    return canContinue;
  };
  res.end = (chunk, encoding, callback) => {
    gzip.end(chunk, encoding, callback);
    return res;
  };

  gzip.on('data', (chunk) => {
    if (write.call(res, chunk) === false) gzip.pause();
  });
  gzip.on('end', () => end.call(res));
  res.on('drain', () => gzip.resume());
  res.on('close', () => gzip.destroy());
}

/** O app se conecta a /hot assim que o código começa a rodar no celular. */
function watchAppStart(server) {
  if (!server || watchedServers.has(server)) return;

  watchedServers.add(server);
  server.on('upgrade', (req) => {
    if (!req.url?.startsWith('/hot')) return;

    const delivery = waiting.get(req.socket.remoteAddress);

    if (delivery) {
      delivery.stop();
      console.log('App aberto no celular.');
    }
  });
}

function reportDelivery(req) {
  const { socket } = req;
  const address = socket.remoteAddress;

  watchAppStart(socket.server);
  waiting.get(address)?.stop();

  let timer;
  const delivery = {
    stop() {
      clearTimeout(timer);
      if (waiting.get(address) === delivery) waiting.delete(address);
    },
  };

  waiting.set(address, delivery);

  return () => {
    // O aviso não encerra a espera: se o app abrir depois, o terminal confirma.
    timer = setTimeout(() => {
      console.warn(
        [
          '',
          `O computador enviou o app, mas ele ainda não abriu no celular depois de ${OPEN_TIMEOUT_MS / 1000} s.`,
          'Se a tela está parada em "Bundling 100%", o envio pelo Wi-Fi parou no caminho.',
          'Feche o app no celular e abra de novo. Se repetir, use o cabo USB: npm run start:usb',
          '',
        ].join('\n')
      );
    }, OPEN_TIMEOUT_MS);
    timer.unref();
  };
}

function withBundleDelivery(metroMiddleware) {
  return (req, res, next) => {
    if (!isAppBundleRequest(req)) {
      return metroMiddleware(req, res, next);
    }

    const startWaiting = reportDelivery(req);
    const acceptsGzip = /\bgzip\b/.test(req.headers['accept-encoding'] ?? '');

    if (acceptsGzip) compress(res);

    // Só conta o tempo do envio, não o da montagem do app.
    const end = res.end;
    res.end = (...args) => {
      startWaiting();
      return end.apply(res, args);
    };

    return metroMiddleware(req, res, next);
  };
}

module.exports = { withBundleDelivery };
