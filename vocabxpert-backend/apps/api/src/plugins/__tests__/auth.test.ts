import Fastify, { type FastifyInstance } from "fastify";
import { authPlugin } from "../auth.ts";

describe("authPlugin", () => {
  let app: FastifyInstance;

  beforeEach(async () => {
    app = Fastify();
    await app.register(authPlugin, {
      verifyToken: async (token) => {
        if (token === "keys-down") throw new TypeError("fetch failed");
        if (!token.startsWith("ok-")) throw new Error("bad token");
        return { uid: token.slice(3), email: null, name: null };
      },
      findUserId: async (uid) => (uid === "ana" ? "user-ana" : null),
    });
    app.get("/public", { config: { auth: "public" } }, async () => "ok");
    app.get("/account", { config: { auth: "account" } }, async (req) => req.account.uid);
    app.get("/words", async (req) => req.userId);
  });

  const get = (url: string, headers: Record<string, string> = {}) =>
    app.inject({ url, headers });

  it("deixa passar rotas públicas sem login", async () => {
    expect((await get("/public")).statusCode).toBe(200);
  });

  it("recusa quem manda só o x-user-id antigo", async () => {
    const res = await get("/words", { "x-user-id": "user-ana" });
    expect(res.statusCode).toBe(401);
  });

  it("usa o usuário do token e ignora o x-user-id", async () => {
    const res = await get("/words", {
      authorization: "Bearer ok-ana",
      "x-user-id": "user-bob",
    });
    expect(res.body).toBe("user-ana");
  });

  it("recusa token inválido", async () => {
    const res = await get("/words", { authorization: "Bearer falso" });
    expect(res.statusCode).toBe(401);
    expect(res.json().error).toBe("INVALID_TOKEN");
  });

  it("não derruba a sessão quando as chaves do Google estão fora do ar", async () => {
    const res = await get("/words", { authorization: "Bearer keys-down" });
    expect(res.statusCode).toBe(503);
  });

  it("pede o cadastro inicial a quem ainda não tem usuário", async () => {
    const headers = { authorization: "Bearer ok-novo" };
    expect((await get("/words", headers)).json().error).toBe("ONBOARDING_REQUIRED");
    expect((await get("/account", headers)).body).toBe("novo");
  });
});
