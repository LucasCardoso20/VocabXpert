import { createRemoteJWKSet, jwtVerify } from "jose";

export type FirebaseAccount = {
  uid: string;
  email: string | null;
  name: string | null;
};

export type VerifyToken = (token: string) => Promise<FirebaseAccount>;

const FIREBASE_KEYS_URL =
  "https://www.googleapis.com/service_accounts/v1/jwk/securetoken@system.gserviceaccount.com";

/**
 * Confere o ID token do Firebase com as chaves públicas do Google.
 * Precisa só do id do projeto: nenhuma chave secreta fica no servidor.
 *
 * https://firebase.google.com/docs/auth/admin/verify-id-tokens
 */
export function createFirebaseTokenVerifier(projectId: string): VerifyToken {
  const keys = createRemoteJWKSet(new URL(FIREBASE_KEYS_URL));

  return async (token) => {
    const { payload } = await jwtVerify(token, keys, {
      algorithms: ["RS256"],
      issuer: `https://securetoken.google.com/${projectId}`,
      audience: projectId,
      requiredClaims: ["exp", "iat", "sub"],
    });

    if (!payload.sub) throw new Error("Token sem usuário.");

    return {
      uid: payload.sub,
      email: typeof payload.email === "string" ? payload.email : null,
      name:
        typeof payload.name === "string" && payload.name.trim()
          ? payload.name.trim().slice(0, 80)
          : null,
    };
  };
}
