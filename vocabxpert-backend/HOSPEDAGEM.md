# Servidor na internet

O servidor roda no [Render](https://render.com/docs/free) e o banco fica no [Neon](https://neon.com/pricing), os dois no plano grátis e sem cartão. A configuração do Render está em [`render.yaml`](../render.yaml), na raiz do repositório.

**Este repositório é público.** O endereço do banco e a chave do Gemini nunca entram em arquivos do Git: ficam só no painel do Render.

## Primeira vez

1. **Banco.** No [Neon](https://console.neon.tech), crie um projeto na região **AWS US East 1 (N. Virginia)**. Em **Connect**, copie o endereço que começa com `postgresql://`.
2. **Palavras.** Com o PostgreSQL do computador ligado, em `vocabxpert-backend`:

   ```powershell
   pnpm install
   pnpm db:copy-to-cloud
   ```

   Cole o endereço do Neon quando o comando pedir. O banco local só é lido. O banco novo precisa estar vazio.
3. **Gemini.** Crie uma chave no [Google AI Studio](https://aistudio.google.com/apikey).
4. **Servidor.** No [Render](https://dashboard.render.com), clique em **New > Blueprint**, conecte este repositório e preencha:
   - `DATABASE_URL`: o endereço do Neon.
   - `FIREBASE_PROJECT_ID`: o mesmo valor do seu `.env`.
   - `GEMINI_API_KEY`: a chave nova.

Quando o deploy terminar, `https://<endereço>.onrender.com/health` responde `"ok":true`.

## Como funciona

- Cada mudança na `main` gera um novo deploy, que também aplica as migrações do banco.
- Depois de 15 minutos sem uso o servidor dorme, e a próxima abertura leva cerca de um minuto. O app espera e mostra "Acordando o servidor…".
- O banco na nuvem e o do computador são separados: depois da cópia, uma palavra criada em um não aparece no outro.
- Para trocar de modelo do Gemini, mude `MAIN_MODEL` em `apps/api/src/services/ai/models.ts`.
