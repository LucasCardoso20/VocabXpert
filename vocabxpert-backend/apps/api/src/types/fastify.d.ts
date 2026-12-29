import "fastify";
import type { FirebaseAccount } from "../services/auth/firebaseToken.ts";

declare module "fastify" {
  interface FastifyContextConfig {
    /**
     * "public": não exige login.
     * "account": exige login, mas aceita quem ainda não tem usuário no banco.
     * Sem valor: exige login e um usuário no banco.
     */
    auth?: "public" | "account";
  }

  interface FastifyRequest {
    userId: string;
    account: FirebaseAccount;
  }
}
