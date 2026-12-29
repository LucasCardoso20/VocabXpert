import { prisma } from "@vocabxpert/db";

/**
 * Passa para uma conta um usuário criado antes do login, quando o app não
 * consegue fazer isso sozinho (ex.: o aparelho não tem mais o id antigo).
 *
 * Uso: pnpm db:link-user <e-mail da conta> <id do usuário com as palavras>
 *
 * O usuário que a conta usa hoje não é apagado: ele só fica sem login.
 */
async function main() {
  const [email, userId] = process.argv.slice(2);

  if (!email || !userId) {
    throw new Error("Uso: pnpm db:link-user <e-mail da conta> <id do usuário>");
  }

  await prisma.$transaction(async (tx) => {
    const current = await tx.user.findUnique({ where: { email } });

    if (!current?.firebaseUid) {
      throw new Error(
        `Nenhuma conta com o e-mail ${email}. Crie a conta no app e termine o cadastro inicial antes.`
      );
    }

    const target = await tx.user.findUnique({ where: { id: userId } });

    if (!target) throw new Error(`Nenhum usuário com o id ${userId}.`);
    if (target.id === current.id) throw new Error("Este usuário já é dessa conta.");
    if (target.firebaseUid) throw new Error("Este usuário já tem outra conta.");

    await tx.user.update({
      where: { id: current.id },
      data: { firebaseUid: null, email: null },
    });
    await tx.user.update({
      where: { id: target.id },
      data: { firebaseUid: current.firebaseUid, email },
    });

    console.log(
      `Pronto. ${email} agora abre o usuário ${target.id}. O usuário ${current.id} continua no banco, sem login.\nFeche e abra o app para ver as palavras.`
    );
  });
}

main()
  .catch((error) => {
    console.error(error instanceof Error ? error.message : error);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
