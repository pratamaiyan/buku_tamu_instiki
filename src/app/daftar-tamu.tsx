import type { ReactNode } from "react";
import { getSupabaseEnv } from "@/lib/supabase/env";
import { createClient } from "@/lib/supabase/server";

type Tamu = {
  id: number;
  created_at: string;
  nama: string;
  instansi: string;
  keperluan: string;
};

const formatWaktu = new Intl.DateTimeFormat("id-ID", {
  timeZone: "Asia/Makassar", // WITA
  day: "numeric",
  month: "short",
  hour: "2-digit",
  minute: "2-digit",
});

/** Dibungkus <Suspense> di page.tsx karena membaca cookie dan database per request. */
export async function DaftarTamu() {
  // Belum ada kredensial Supabase: tampilkan daftar kosong saja.
  if (!getSupabaseEnv()) return <BelumAdaTamu />;

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("buku_tamu")
    .select("id, created_at, nama, instansi, keperluan")
    .order("created_at", { ascending: false })
    .limit(20);

  if (error) {
    console.error("Gagal membaca buku tamu:", error);
    const tabelBelumAda = error.code === "PGRST205" || error.code === "42P01";
    return (
      <Pesan judul={tabelBelumAda ? "Tabel buku_tamu belum ada" : "Daftar tamu tidak bisa dimuat"}>
        {tabelBelumAda
          ? "Supabase sudah terhubung. Langkah terakhir: buka SQL Editor di dashboard Supabase, tempel seluruh isi file supabase/schema.sql, lalu klik Run."
          : `Supabase membalas: ${error.message}. Periksa URL dan key di .env.local, lalu muat ulang halaman.`}
      </Pesan>
    );
  }

  const tamu = (data ?? []) as Tamu[];

  if (tamu.length === 0) return <BelumAdaTamu />;

  return (
    <ol>
      {tamu.map((t) => (
        <li key={t.id} className="buku-baris py-3">
          <div className="flex items-baseline justify-between gap-4">
            <span className="font-tangan text-[1.75rem] leading-tight text-tinta break-words min-w-0">
              {t.nama}
            </span>
            <time
              dateTime={t.created_at}
              className="shrink-0 text-xs text-teks-redup tabular-nums"
            >
              {formatWaktu.format(new Date(t.created_at))}
            </time>
          </div>
          <p className="text-sm text-teks">{t.instansi}</p>
          <p className="text-sm text-teks-redup">{t.keperluan}</p>
        </li>
      ))}
    </ol>
  );
}

function BelumAdaTamu() {
  return (
    <p className="buku-baris py-6 text-teks-redup">
      Belum ada tamu yang tercatat. Jadilah yang pertama menandatangani buku tamu.
    </p>
  );
}

export function DaftarTamuMemuat() {
  return (
    <div aria-busy="true">
      <p className="buku-baris py-3 text-sm text-teks-redup">Memuat daftar tamu…</p>
      {Array.from({ length: 4 }, (_, i) => (
        <div key={i} className="buku-baris h-[5.5rem]" />
      ))}
    </div>
  );
}

function Pesan({
  judul,
  children,
}: {
  judul: string;
  children: ReactNode;
}) {
  return (
    <div className="buku-baris py-5">
      <p className="font-semibold text-teks">{judul}</p>
      <div className="mt-1 text-sm leading-relaxed text-teks-redup">{children}</div>
    </div>
  );
}
