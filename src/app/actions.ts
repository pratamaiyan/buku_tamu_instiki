"use server";

import { refresh } from "next/cache";
import { getSupabaseEnv } from "@/lib/supabase/env";
import { createClient } from "@/lib/supabase/server";

export type Field = "nama" | "instansi" | "keperluan" | "bertemu_dengan" | "no_hp";

export type FormState = {
  status: "idle" | "success" | "error";
  message: string;
  fieldErrors?: Partial<Record<Field, string>>;
  values?: Partial<Record<Field, string>>;
};

const LIMITS: Record<Field, number> = {
  nama: 100,
  instansi: 150,
  keperluan: 200,
  bertemu_dengan: 100,
  no_hp: 20,
};

const REQUIRED: Partial<Record<Field, string>> = {
  nama: "Tulis nama lengkap Anda.",
  instansi: "Tulis asal atau instansi Anda.",
  keperluan: "Tulis keperluan kunjungan Anda.",
};

export async function tandaTanganBukuTamu(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  const values = {} as Record<Field, string>;
  for (const field of Object.keys(LIMITS) as Field[]) {
    values[field] = String(formData.get(field) ?? "").trim();
  }

  const fieldErrors: Partial<Record<Field, string>> = {};
  for (const field of Object.keys(LIMITS) as Field[]) {
    const requiredMessage = REQUIRED[field];
    if (requiredMessage && !values[field]) {
      fieldErrors[field] = requiredMessage;
    } else if (values[field].length > LIMITS[field]) {
      fieldErrors[field] = `Maksimal ${LIMITS[field]} karakter.`;
    }
  }
  if (values.no_hp && !/^\+?[0-9][0-9\s-]{7,19}$/.test(values.no_hp)) {
    fieldErrors.no_hp = "Gunakan angka saja, contoh 0812 3456 7890.";
  }

  if (Object.keys(fieldErrors).length > 0) {
    return {
      status: "error",
      message: "Periksa kembali isian yang ditandai.",
      fieldErrors,
      values,
    };
  }

  if (!getSupabaseEnv()) {
    return {
      status: "error",
      message:
        "Buku tamu belum terhubung ke Supabase. Isi kredensial di .env.local lalu jalankan ulang server.",
      values,
    };
  }

  const supabase = await createClient();
  const { error } = await supabase.from("buku_tamu").insert({
    nama: values.nama,
    instansi: values.instansi,
    keperluan: values.keperluan,
    bertemu_dengan: values.bertemu_dengan || null,
    no_hp: values.no_hp || null,
  });

  if (error) {
    console.error("Gagal menyimpan buku tamu:", error);
    return { status: "error", message: describeError(error.code), values };
  }

  refresh();
  return {
    status: "success",
    message: `Terima kasih, ${values.nama}. Nama Anda sudah tercatat di buku tamu.`,
  };
}

function describeError(code: string | undefined) {
  if (code === "PGRST205" || code === "42P01") {
    return "Tabel buku_tamu belum ada. Jalankan file supabase/schema.sql di SQL Editor Supabase.";
  }
  if (code === "42501") {
    return "Supabase menolak penyimpanan. Jalankan ulang seluruh isi supabase/schema.sql agar izin tabel lengkap.";
  }
  return "Buku tamu belum tersimpan karena gangguan koneksi. Coba tanda tangani lagi.";
}
