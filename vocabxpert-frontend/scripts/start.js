/**
 * Inicia o Expo anunciando o IP da rede local.
 *
 * O Expo desiste de procurar o IP após 500 ms e usa 127.0.0.1, que o celular
 * não alcança. Aqui a busca não tem esse limite e ignora adaptadores virtuais.
 *
 * Para forçar um endereço, defina REACT_NATIVE_PACKAGER_HOSTNAME.
 */
const { spawn } = require('node:child_process');
const dgram = require('node:dgram');
const os = require('node:os');

const { warnAboutTranslations } = require('./checkTranslations');

const VIRTUAL_ADAPTER = /vEthernet|WSL|Hyper-V|VirtualBox|VMware|Docker|^(docker|br-|veth)/i;

function getLanAddresses() {
  return Object.entries(os.networkInterfaces())
    .filter(([name]) => !VIRTUAL_ADAPTER.test(name))
    .flatMap(([, addresses]) => addresses ?? [])
    .filter((a) => a.family === 'IPv4' && !a.internal && !a.address.startsWith('169.254.'))
    .map((a) => a.address);
}

/** IP da interface usada para sair à internet. Nenhum pacote é enviado. */
function getDefaultRouteAddress() {
  return new Promise((resolve) => {
    const socket = dgram.createSocket('udp4');

    socket.once('error', () => {
      socket.close();
      resolve(null);
    });
    socket.connect(53, '1.1.1.1', () => {
      const { address } = socket.address();
      socket.close();
      resolve(address);
    });
  });
}

async function main() {
  const args = process.argv.slice(2);
  const env = { ...process.env };
  const usesOtherHost = args.some((arg) =>
    ['--localhost', '--tunnel', '--host', '-m'].includes(arg)
  );

  if (usesOtherHost) {
    // A variável teria prioridade sobre a opção escolhida.
    delete env.REACT_NATIVE_PACKAGER_HOSTNAME;
  } else if (!env.REACT_NATIVE_PACKAGER_HOSTNAME) {
    const addresses = getLanAddresses();
    const routeAddress = await getDefaultRouteAddress();
    const host = addresses.includes(routeAddress) ? routeAddress : addresses[0];

    if (host) {
      env.REACT_NATIVE_PACKAGER_HOSTNAME = host;
    } else {
      console.warn('Nenhuma rede local encontrada. Conecte o computador ao Wi-Fi.');
    }
  }

  if (env.REACT_NATIVE_PACKAGER_HOSTNAME) {
    console.log(`Endereço para o celular: ${env.REACT_NATIVE_PACKAGER_HOSTNAME}`);
  }

  try {
    warnAboutTranslations();
  } catch (error) {
    // Um arquivo de tradução quebrado não impede de abrir o app; o Expo mostra o erro.
    console.warn(`Não foi possível conferir as traduções: ${error.message}`);
  }

  const child = spawn(
    process.execPath,
    [require.resolve('expo/bin/cli'), 'start', ...args],
    { env, stdio: 'inherit' }
  );

  // Ctrl+C chega também ao Expo, que encerra e define o código de saída.
  process.on('SIGINT', () => {});
  process.on('SIGTERM', () => child.kill());
  child.on('exit', (code) => process.exit(code ?? 0));
}

main();
