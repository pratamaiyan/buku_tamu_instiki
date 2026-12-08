import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { requireSupabaseEnv } from "./env";

/**
 * Supabase client untuk Server Component, Server Action, dan Route Handler.
 * Buat client baru di setiap request, jangan disimpan di variabel global.
 */
export async function createClient() {
  const { url, key } = requireSupabaseEnv();
  const cookieStore = await cookies();

  return createServerClient(url, key, {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet) {
        try {
          cookiesToSet.forEach(({ name, value, options }) =>
            cookieStore.set(name, value, options),
          );
        } catch {
          // Dipanggil dari Server Component, yang tidak boleh menulis cookie.
          // Aman diabaikan karena src/proxy.ts yang memperbarui sesi login.
        }
      },
    },
  });
}
