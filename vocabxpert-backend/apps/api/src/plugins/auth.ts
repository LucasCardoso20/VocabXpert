import fp from "fastify-plugin";
import type { FastifyPluginAsync } from "fastify";
import type { VerifyToken } from "../services/auth/firebaseToken.ts";

type AuthPluginOptions = {
  verifyToken: VerifyToken;
  findUserId: (firebaseUid: string) => Promise<string | null>;
};

const isKeyServerFailure = (error: unknown) => {
  const code = (error as { code?: string } | null)?.code;
  return code === "ERR_JWKS_TIMEOUT" || code === "ERR_JOSE_GENERIC" || error instanceof TypeError;
};

const plugin: FastifyPluginAsync<AuthPluginOptions> = async (app, options) => {
  app.addHook("onRequest", async (req, reply) => {
    const access = req.routeOptions.config.auth;
    if (access === "public" || req.is404) return;

    const token = /^Bearer (\S+)$/i.exec(req.headers.authorization ?? "")?.[1];

    if (!token) {
      return reply.status(401).send({
        ok: false,
        error: "UNAUTHENTICATED",
        message: "Entre na sua conta.",
      });
    }

    try {
      req.account = await options.verifyToken(token);
    } catch (error) {
      if (isKeyServerFailure(error)) {
        req.log.error({ err: error }, "FIREBASE_KEYS_UNAVAILABLE");
        return reply.status(503).send({
          ok: false,
          error: "AUTH_UNAVAILABLE",
          message: "Não foi possível conferir o login agora.",
        });
      }

      req.log.info({ err: error }, "INVALID_TOKEN");
      return reply.status(401).send({
        ok: false,
        error: "INVALID_TOKEN",
        message: "Sua sessão expirou. Entre de novo.",
      });
    }

    if (access === "account") return;

    const userId = await options.findUserId(req.account.uid);

    if (!userId) {
      return reply.status(403).send({
        ok: false,
        error: "ONBOARDING_REQUIRED",
        message: "Complete o cadastro inicial.",
      });
    }

    req.userId = userId;
  });
};

export const authPlugin = fp(plugin, { name: "auth" });
