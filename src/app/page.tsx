import { Suspense } from "react";
import { DaftarTamu, DaftarTamuMemuat } from "./daftar-tamu";
import { GuestbookForm } from "./guestbook-form";

export default function Home() {
  return (
    <main className="mx-auto w-full max-w-6xl px-5 py-10 sm:px-8 md:py-16">
      <header className="max-w-2xl">
        <h1 className="text-5xl font-extrabold tracking-tight text-teks sm:text-6xl">
          Buku Tamu INSTIKI
        </h1>
        <p className="mt-4 text-lg leading-relaxed text-teks-redup">
          Selamat datang. Silakan tulis nama dan keperluan Anda sebelum bertemu
          staf kami.
        </p>
      </header>

      <div className="mt-12 grid gap-12 md:grid-cols-[minmax(0,24rem)_minmax(0,1fr)] md:gap-16">
        <section aria-labelledby="judul-form">
          <h2 id="judul-form" className="sr-only">
            Isi buku tamu
          </h2>
          <GuestbookForm />
        </section>

        <section aria-labelledby="judul-daftar" className="buku min-w-0">
          <div className="buku-baris flex items-baseline justify-between gap-4 pb-3">
            <h2 id="judul-daftar" className="text-xl font-bold text-teks">
              Tamu terbaru
            </h2>
            <p className="text-xs text-teks-redup">Waktu dalam WITA</p>
          </div>

          <Suspense fallback={<DaftarTamuMemuat />}>
            <DaftarTamu />
          </Suspense>
        </section>
      </div>
    </main>
  );
}
