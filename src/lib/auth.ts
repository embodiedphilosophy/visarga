/**
 * Sign-in, through Neon Auth (email and password). Until it is configured (NEON_AUTH_BASE_URL and
 * NEON_AUTH_COOKIE_SECRET), there are no accounts and every visitor is anonymous.
 */
import { createNeonAuth } from "@neondatabase/auth/next/server";

export const authConfigured = () =>
  !!process.env.NEON_AUTH_BASE_URL && (process.env.NEON_AUTH_COOKIE_SECRET ?? "").length >= 32;

let instance: ReturnType<typeof createNeonAuth> | null = null;
export function getAuth() {
  if (!authConfigured()) return null;
  instance ??= createNeonAuth({
    baseUrl: process.env.NEON_AUTH_BASE_URL!,
    cookies: { secret: process.env.NEON_AUTH_COOKIE_SECRET! },
  });
  return instance;
}
