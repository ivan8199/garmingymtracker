import { createRemoteJWKSet, jwtVerify } from "jose";

// Cloudflare's public keys, kept between requests to the same isolate
let keys: ReturnType<typeof createRemoteJWKSet> | undefined;

/**
 * The email Cloudflare Access signed in, or null when nobody is.
 * Access already blocks strangers before the Worker runs. Checking its token
 * here keeps the data closed if Access is ever switched off or misconfigured.
 */
export async function signedInEmail(request: Request, env: Env): Promise<string | null> {
  if (import.meta.env.DEV && import.meta.env.VITE_DEV_USER_EMAIL) {
    return import.meta.env.VITE_DEV_USER_EMAIL;
  }
  const token = request.headers.get("Cf-Access-Jwt-Assertion");
  // jose skips the audience check when the audience is empty, so stop here
  if (!token || !env.ACCESS_TEAM_DOMAIN || !env.ACCESS_AUD) {
    return null;
  }
  keys ??= createRemoteJWKSet(new URL("/cdn-cgi/access/certs", env.ACCESS_TEAM_DOMAIN));
  try {
    const { payload } = await jwtVerify(token, keys, {
      issuer: env.ACCESS_TEAM_DOMAIN,
      audience: env.ACCESS_AUD,
    });
    return typeof payload.email === "string" && payload.email ? payload.email.toLowerCase() : null;
  } catch (error) {
    console.warn("Rejected Access token", error);
    return null;
  }
}
