
"use client";

import Link from "next/link";
import ProfileMenu from "./ProfileMenu";
import NotifikasiMahasiswa from "./NotifikasiMahasiswa";
import { useState } from "react";

function CampusLogo() {
  return (
    <div className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-blue-600 shadow-sm sm:h-11 sm:w-11">
      <svg
        viewBox="0 0 48 48"
        fill="none"
        className="h-7 w-7 sm:h-8 sm:w-8"
        aria-hidden="true"
      >
        <path
          d="M9 39V18L24 9L39 18V39H9Z"
          stroke="white"
          strokeWidth="2.5"
          strokeLinejoin="round"
        />
        <path
          d="M18 39V27H30V39M16 21H18M23 21H25M30 21H32"
          stroke="white"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle cx="35" cy="34" r="9" fill="#22C5D9" />
        <path
          d="M31 34L34 37L39 31"
          stroke="white"
          strokeWidth="2.3"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </div>
  );
}

function WhatsAppIcon({ className = "h-5 w-5" }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      className={className}
      aria-hidden="true"
    >
      <path d="M20.52 3.48A11.8 11.8 0 0 0 12.13 0C5.6 0 .28 5.31.28 11.85c0 2.09.55 4.13 1.59 5.93L.2 24l6.39-1.67a11.86 11.86 0 0 0 5.54 1.4h.01c6.53 0 11.85-5.31 11.85-11.85 0-3.16-1.23-6.13-3.47-8.4ZM12.14 21.7h-.01a9.83 9.83 0 0 1-5.01-1.37l-.36-.21-3.79.99 1.01-3.69-.23-.38a9.82 9.82 0 0 1-1.51-5.19c0-5.44 4.43-9.87 9.88-9.87a9.8 9.8 0 0 1 6.99 2.9 9.8 9.8 0 0 1 2.89 6.99c0 5.44-4.43 9.87-9.86 9.87Zm5.42-7.39c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.95 1.17-.17.2-.35.22-.65.07-.3-.15-1.26-.46-2.4-1.47-.89-.79-1.49-1.77-1.67-2.07-.17-.3-.02-.46.13-.61.14-.14.3-.35.45-.52.15-.18.2-.3.3-.5.1-.2.05-.37-.02-.52-.08-.15-.67-1.62-.92-2.22-.24-.58-.48-.5-.67-.51l-.57-.01c-.2 0-.52.07-.79.37-.27.3-1.04 1.02-1.04 2.48s1.07 2.88 1.22 3.08c.15.2 2.1 3.2 5.08 4.49.71.31 1.27.5 1.7.64.72.23 1.37.2 1.88.12.57-.09 1.76-.72 2.01-1.42.25-.7.25-1.3.17-1.42-.07-.13-.27-.2-.57-.35Z" />
    </svg>
  );
}

function HubungiAdmin() {
  const [terbuka, setTerbuka] = useState(false);

  const nomorAdmin = "6281210429863";
  const pesan =
    "Halo Admin CampusCare, saya ingin bertanya terkait pengaduan fasilitas kampus.";
  const linkWhatsApp = `https://wa.me/${nomorAdmin}?text=${encodeURIComponent(pesan)}`;

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setTerbuka(!terbuka)}
        aria-label="Hubungi Admin"
        aria-expanded={terbuka}
        title="Hubungi Admin"
        className={`flex h-9 w-9 items-center justify-center rounded-xl border transition sm:h-10 sm:w-10 ${
          terbuka
            ? "border-green-400/40 bg-green-500/15 text-green-400"
            : "border-slate-700 bg-slate-800 text-slate-300 hover:border-green-400/40 hover:bg-green-500/10 hover:text-green-400"
        }`}
      >
        <WhatsAppIcon className="h-4 w-4 sm:h-5 sm:w-5" />
      </button>

      {terbuka && (
        <>
          <button
            type="button"
            aria-label="Tutup menu"
            onClick={() => setTerbuka(false)}
            className="fixed inset-0 z-40 cursor-default"
          />

          <div className="absolute right-0 top-12 z-50 w-[min(18rem,calc(100vw-2rem))] overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xl shadow-slate-900/20">
            <div className="border-b border-slate-100 px-4 py-4">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-green-50 text-green-600">
                  <WhatsAppIcon />
                </div>

                <div>
                  <p className="text-sm font-bold text-slate-800">
                    Admin CampusCare
                  </p>
                  <p className="mt-0.5 text-xs text-slate-500">
                    Layanan bantuan mahasiswa
                  </p>
                </div>
              </div>
            </div>

            <div className="p-4">
              <p className="text-xs leading-relaxed text-slate-500">
                Punya pertanyaan atau membutuhkan bantuan terkait pengaduan
                fasilitas kampus? Silakan hubungi admin.
              </p>

              <a
                href={linkWhatsApp}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-4 flex w-full items-center justify-center gap-2 rounded-lg bg-green-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-green-700"
              >
                <WhatsAppIcon className="h-4 w-4" />
                Chat melalui WhatsApp
              </a>
            </div>
          </div>
        </>
      )}
    </div>
  );
}

export default function Header({ nama, email, role }) {
  const halamanUtama = role === "admin" ? "/admin" : "/mahasiswa";

  return (
    <header className="sticky top-0 z-40 w-full border-b border-[#263D5C] bg-[#102444]">
      <div className="mx-auto flex min-h-[64px] max-w-7xl items-center justify-between gap-2 px-3 sm:min-h-[76px] sm:gap-3 sm:px-6 lg:px-8">
        <Link
          href={halamanUtama}
          className="flex min-w-0 items-center gap-2 sm:gap-3"
        >
          <CampusLogo />

          <div className="min-w-0">
            <h1 className="truncate text-lg font-extrabold tracking-tight text-white sm:text-xl">
              Campus<span className="text-sky-400">Care</span>
            </h1>

            <p className="hidden text-[10px] font-semibold tracking-[0.14em] text-slate-400 sm:block">
              CAMPUS FACILITY SERVICES
            </p>
          </div>
        </Link>

        <div className="flex shrink-0 items-center gap-1.5 sm:gap-3">
          {role === "mahasiswa" && (
            <>
              <NotifikasiMahasiswa />
              <HubungiAdmin />
            </>
          )}

          <div className="ml-1 border-l border-slate-700 pl-1.5 sm:ml-2 sm:pl-3">
            <ProfileMenu
              nama={nama}
              email={email}
              role={role}
            />
          </div>
        </div>
      </div>
    </header>
  );
}
