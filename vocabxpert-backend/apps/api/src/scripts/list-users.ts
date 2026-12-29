import { prisma } from "@vocabxpert/db";

// Lista os usuários do banco, para encontrar palavras criadas antes do login.
async function main() {
  const users = await prisma.user.findMany({
    orderBy: { createdAt: "desc" },
    select: {
      id: true,
      displayName: true,
      email: true,
      firebaseUid: true,
      createdAt: true,
      _count: { select: { vocabs: true } },
      vocabs: {
        orderBy: { createdAt: "desc" },
        take: 5,
        select: { word: true },
      },
    },
  });

  if (users.length === 0) {
    console.log("Nenhum usuário no banco.");
    return;
  }

  for (const user of users) {
    const words = user.vocabs.map((vocab) => vocab.word).join(", ") || "-";

    const login = user.firebaseUid ? user.email ?? "sim" : "ainda sem login";

    console.log(`
${user.displayName}, criado em ${user.createdAt.toLocaleString("pt-BR")}
  Login: ${login}
  Palavras: ${user._count.vocabs} (últimas: ${words})
  EXPO_PUBLIC_DEV_USER_ID=${user.id}`);
  }
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
