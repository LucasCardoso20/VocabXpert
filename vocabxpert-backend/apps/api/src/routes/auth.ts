import type { FastifyPluginAsync } from "fastify";
import { z } from "zod";
import { prisma } from "@vocabxpert/db";
import { googleReturnPage } from "../services/auth/googleReturnPage.ts";
import {
  availableEmail,
  findRegisteredUser,
} from "../services/auth/registeredUser.ts";

const ClaimBodySchema = z.object({ legacyUserId: z.string().min(1).max(100) });

// Nomes que o app gravava antes de existir cadastro.
const PLACEHOLDER_NAMES = ["Usuário", "Usuário Anônimo"];

export const authRoutes: FastifyPluginAsync = async (app) => {
  /**
   * GET /auth/google/callback
   *
   * O Google só devolve o login para um endereço https. Esta página leva a
   * resposta de volta ao app. O código sozinho não serve para entrar: o
   * Firebase também exige a sessão que ficou no aparelho.
   */
  app.get("/auth/google/callback", { config: { auth: "public" } }, async (req, reply) => {
    const query = new URL(req.url, "http://localhost").search;

    return reply
      .header("Cache-Control", "no-store")
      .header("Referrer-Policy", "no-referrer")
      .type("text/html; charset=utf-8")
      .send(googleReturnPage(query));
  });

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
