"use client";

import { useActionState, type InputHTMLAttributes } from "react";
import { tandaTanganBukuTamu, type Field, type FormState } from "./actions";

const initialState: FormState = { status: "idle", message: "" };

const SARAN_KEPERLUAN = [
  "Informasi pendaftaran mahasiswa baru",
  "Kunjungan kerja",
  "Rapat atau undangan",
  "Bertemu dosen",
  "Urusan akademik",
];

export function GuestbookForm() {
  const [state, formAction, pending] = useActionState(
    tandaTanganBukuTamu,
    initialState,
  );

  return (
    <form action={formAction} className="flex flex-col gap-5" noValidate>
      <TextField
        name="nama"
        label="Nama lengkap"
        autoComplete="name"
        required
        maxLength={100}
        state={state}
      />
      <TextField
        name="instansi"
        label="Asal / instansi"
        autoComplete="organization"
        placeholder="Contoh: SMA Negeri 1 Denpasar"
        required
        maxLength={150}
        state={state}
      />
      <TextField
        name="keperluan"
        label="Keperluan"
        list="saran-keperluan"
        required
        maxLength={200}
        state={state}
      />
      <datalist id="saran-keperluan">
        {SARAN_KEPERLUAN.map((saran) => (
          <option key={saran} value={saran} />
        ))}
      </datalist>
      <TextField
        name="bertemu_dengan"
        label="Ingin bertemu dengan"
        optional
        maxLength={100}
        state={state}
      />
      <TextField
        name="no_hp"
        label="Nomor HP"
        type="tel"
        inputMode="tel"
        autoComplete="tel"
        optional
        hint="Hanya untuk staf INSTIKI, tidak ditampilkan di daftar tamu."
        maxLength={20}
        state={state}
      />

      <button
        type="submit"
        disabled={pending}
        className="mt-1 rounded-lg bg-tinta px-5 py-3.5 text-base font-semibold text-white transition-colors hover:bg-tinta-tua disabled:cursor-wait disabled:opacity-70"
      >
        {pending ? "Menyimpan…" : "Tanda tangani buku tamu"}
      </button>

      <p
        aria-live="polite"
        className={
          state.status === "error"
            ? "text-sm text-galat"
            : "text-sm font-medium text-tinta"
        }
      >
        {state.message}
      </p>
    </form>
  );
}

type TextFieldProps = {
  name: Field;
  label: string;
  state: FormState;
  optional?: boolean;
  hint?: string;
} & Omit<InputHTMLAttributes<HTMLInputElement>, "name">;

function TextField({
  name,
  label,
  state,
  optional,
  hint,
  ...inputProps
}: TextFieldProps) {
  const error = state.fieldErrors?.[name];
  const id = `field-${name}`;
  const describedBy =
    [hint ? `${id}-hint` : null, error ? `${id}-error` : null]
      .filter(Boolean)
      .join(" ") || undefined;

  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="text-sm font-semibold text-teks">
        {label}
        {optional && (
          <span className="font-normal text-teks-redup"> (opsional)</span>
        )}
      </label>
      <input
        id={id}
        name={name}
        defaultValue={state.values?.[name]}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy}
        className="rounded-lg border border-garis-tegas bg-white px-3.5 py-2.5 text-base text-teks placeholder:text-teks-redup/70 aria-invalid:border-galat"
        {...inputProps}
      />
      {hint && (
        <p id={`${id}-hint`} className="text-xs text-teks-redup">
          {hint}
        </p>
      )}
      {error && (
        <p id={`${id}-error`} className="text-sm text-galat">
          {error}
        </p>
      )}
    </div>
  );
}
