import type { FastifyPluginAsync } from "fastify";
import { z } from "zod";
import { prisma } from "@vocabxpert/db";
import {
  availableEmail,
  findRegisteredUser,
} from "../services/auth/registeredUser.ts";

const ClaimBodySchema = z.object({ legacyUserId: z.string().min(1).max(100) });

// Nomes que o app gravava antes de existir cadastro.
const PLACEHOLDER_NAMES = ["Usuário", "Usuário Anônimo"];

export const authRoutes: FastifyPluginAsync = async (app) => {
  /** GET /auth/me: diz se a conta que entrou já tem usuário no banco. */
  app.get("/auth/me", { config: { auth: "account" } }, async (req) => {
    const user = await findRegisteredUser(req.account.uid);

    return { ok: true, user };
  });

  /**
   * POST /auth/claim
   *
   * Vincula à conta que entrou um usuário criado antes de existir login, com
   * todas as palavras. Só funciona enquanto esse usuário não tem dono.
   */
  app.post("/auth/claim", { config: { auth: "account" } }, async (req, reply) => {
    const body = ClaimBodySchema.safeParse(req.body);

    if (!body.success) {
      return reply.status(400).send({ ok: false, error: "INVALID_BODY" });
    }

    const { uid, name } = req.account;
    const { legacyUserId } = body.data;

    const current = await findRegisteredUser(uid);

    if (current) {
      if (current.userId === legacyUserId) return { ok: true, user: current };

      return reply.status(409).send({
        ok: false,
        error: "ACCOUNT_ALREADY_REGISTERED",
      });
    }

    const email = await availableEmail(req.account.email);

    // A condição firebaseUid: null evita que duas contas fiquem com o mesmo usuário.
    const { count } = await prisma.user.updateMany({
      where: { id: legacyUserId, firebaseUid: null },
      data: { firebaseUid: uid, ...(email ? { email } : {}) },
    });

    if (count === 0) {
      return reply.status(404).send({ ok: false, error: "NOT_CLAIMABLE" });
    }

    if (name) {
      await prisma.user.updateMany({
        where: { id: legacyUserId, displayName: { in: PLACEHOLDER_NAMES } },
        data: { displayName: name },
      });
    }

    req.log.info({ userId: legacyUserId }, "LEGACY_USER_CLAIMED");

    return { ok: true, user: await findRegisteredUser(uid) };
  });
};
