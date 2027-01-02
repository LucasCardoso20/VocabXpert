/** Igual ao "scheme" do app.json e ao GOOGLE_APP_URL do app. */
const APP_URL = "vocabxpertfrontend://login";

const escapeHtml = (text: string) =>
  text.replace(/[&<>"']/g, (char) => `&#${char.charCodeAt(0)};`);

/**
 * Abre o app com a resposta do Google. O botão fica para quando o navegador
 * não deixa a página abrir o app sozinha.
 */
export function googleReturnPage(query: string): string {
  // URLSearchParams recodifica tudo, então aspas e sinais não chegam crus à página.
  const appUrl = escapeHtml(`${APP_URL}?${new URLSearchParams(query)}`);

  return `<!doctype html>
<html lang="pt">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>VocabXpert</title>
<style>
body { margin: 0; min-height: 100vh; display: grid; place-items: center; background: #2563eb; font-family: system-ui, sans-serif; }
a { padding: 18px 32px; border-radius: 999px; background: #fff; color: #1d4ed8; font-size: 18px; font-weight: 700; text-decoration: none; }
</style>
</head>
<body>
<a id="open" href="${appUrl}">Voltar para o VocabXpert</a>
<script>location.replace(document.getElementById("open").href)</script>
</body>
</html>`;
}
