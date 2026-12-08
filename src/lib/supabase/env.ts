/**
 * Membaca kredensial Supabase dari environment variable.
 *
 * Supabase sekarang memberi "publishable key" (sb_publishable_...). Project lama
 * memakai "anon key". Keduanya didukung: isi salah satu saja.
 *
 * Mengembalikan null bila belum diisi, supaya halaman bisa menampilkan
 * petunjuk setup alih-alih error.
 */
export function getSupabaseEnv() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key =
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ||
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!url || !key) return null;
  return { url, key };
}

export function requireSupabaseEnv() {
  const env = getSupabaseEnv();
  if (!env) {
    throw new Error(
      "Supabase belum dikonfigurasi. Isi NEXT_PUBLIC_SUPABASE_URL dan NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY di .env.local (lokal) atau di Environment Variables Vercel.",
    );
  }
  return env;
}
