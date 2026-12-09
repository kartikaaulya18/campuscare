
"use client";

import Link from "next/link";
import ProfileMenu from "./ProfileMenu";
import NotifikasiMahasiswa from "./NotifikasiMahasiswa";
import { useState } from "react";

function CampusLogo() {
  return (
    <div className="relative flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-2xl bg-gradient-to-br from-blue-500 via-blue-700 to-indigo-900 shadow-lg shadow-blue-900/20">
      <svg
        viewBox="0 0 48 48"
        fill="none"
        className="h-8 w-8"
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

function HubungiAdmin() {
  const [terbuka, setTerbuka] = useState(false);

  const nomorAdmin = "6281210429863";
  const pesan = "Halo Admin CampusCare, saya ingin bertanya terkait pengaduan fasilitas kampus.";
  const linkWhatsApp = `https://wa.me/${nomorAdmin}?text=${encodeURIComponent(pesan)}`;

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setTerbuka(!terbuka)}
        aria-label="Hubungi Admin"
        aria-expanded={terbuka}
        className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 transition hover:border-green-200 hover:bg-green-50 hover:text-green-600"
        title="Hubungi Admin"
      >
        <svg
          viewBox="0 0 24 24"
          fill="currentColor"
          className="h-5 w-5"
          aria-hidden="true"
        >
          <path d="M20.52 3.48A11.8 11.8 0 0 0 12.13 0C5.6 0 .28 5.31.28 11.85c0 2.09.55 4.13 1.59 5.93L.2 24l6.39-1.67a11.86 11.86 0 0 0 5.54 1.4h.01c6.53 0 11.85-5.31 11.85-11.85 0-3.16-1.23-6.13-3.47-8.4ZM12.14 21.7h-.01a9.83 9.83 0 0 1-5.01-1.37l-.36-.21-3.79.99 1.01-3.69-.23-.38a9.82 9.82 0 0 1-1.51-5.19c0-5.44 4.43-9.87 9.88-9.87a9.8 9.8 0 0 1 6.99 2.9 9.8 9.8 0 0 1 2.89 6.99c0 5.44-4.43 9.87-9.86 9.87Zm5.42-7.39c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.95 1.17-.17.2-.35.22-.65.07-.3-.15-1.26-.46-2.4-1.47-.89-.79-1.49-1.77-1.67-2.07-.17-.3-.02-.46.13-.61.14-.14.3-.35.45-.52.15-.18.2-.3.3-.5.1-.2.05-.37-.02-.52-.08-.15-.67-1.62-.92-2.22-.24-.58-.48-.5-.67-.51l-.57-.01c-.2 0-.52.07-.79.37-.27.3-1.04 1.02-1.04 2.48s1.07 2.88 1.22 3.08c.15.2 2.1 3.2 5.08 4.49.71.31 1.27.5 1.7.64.72.23 1.37.2 1.88.12.57-.09 1.76-.72 2.01-1.42.25-.7.25-1.3.17-1.42-.07-.13-.27-.2-.57-.35Z" />
        </svg>
      </button>

      {terbuka && (
        <div className="absolute right-0 top-12 z-50 w-72 overflow-hidden rounded-2xl border border-slate-200 bg-white p-4 shadow-xl shadow-slate-900/10">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-green-100 text-green-600">
              <svg
                viewBox="0 0 24 24"
                fill="currentColor"
                className="h-6 w-6"
                aria-hidden="true"
              >
                <path d="M20.52 3.48A11.8 11.8 0 0 0 12.13 0C5.6 0 .28 5.31.28 11.85c0 2.09.55 4.13 1.59 5.93L.2 24l6.39-1.67a11.86 11.86 0 0 0 5.54 1.4h.01c6.53 0 11.85-5.31 11.85-11.85 0-3.16-1.23-6.13-3.47-8.4ZM12.14 21.7h-.01a9.83 9.83 0 0 1-5.01-1.37l-.36-.21-3.79.99 1.01-3.69-.23-.38a9.82 9.82 0 0 1-1.51-5.19c0-5.44 4.43-9.87 9.88-9.87a9.8 9.8 0 0 1 6.99 2.9 9.8 9.8 0 0 1 2.89 6.99c0 5.44-4.43 9.87-9.86 9.87Z" />
              </svg>
            </div>

            <div>
              <p className="text-sm font-bold text-slate-800">
                Admin CampusCare
              </p>
              <p className="text-xs text-slate-500">
                Layanan bantuan mahasiswa
              </p>
            </div>
          </div>

          <p className="mt-3 text-xs leading-relaxed text-slate-500">
            Butuh bantuan atau punya pertanyaan terkait pengaduan fasilitas kampus? Hubungi admin melalui WhatsApp.
          </p>

          <a
            href={linkWhatsApp}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl bg-green-500 px-4 py-3 text-sm font-bold text-white transition hover:bg-green-600"
          >
            <svg
              viewBox="0 0 24 24"
              fill="currentColor"
              className="h-4 w-4"
              aria-hidden="true"
            >
              <path d="M20.52 3.48A11.8 11.8 0 0 0 12.13 0C5.6 0 .28 5.31.28 11.85c0 2.09.55 4.13 1.59 5.93L.2 24l6.39-1.67a11.86 11.86 0 0 0 5.54 1.4h.01c6.53 0 11.85-5.31 11.85-11.85 0-3.16-1.23-6.13-3.47-8.4Z" />
            </svg>
            Chat WhatsApp
          </a>
        </div>
      )}
    </div>
  );
}

export default function Header({ nama, email, role }) {
  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/95 shadow-sm shadow-slate-900/[0.03] backdrop-blur-xl">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-5 py-3 sm:px-6">
        <Link
          href={role === "admin" ? "/admin" : "/mahasiswa"}
          className="group flex items-center gap-3"
        >
          <CampusLogo />

          <div>
            <h1 className="text-xl font-extrabold tracking-tight text-slate-900">
              Campus<span className="text-blue-600">Care</span>
            </h1>
            <p className="text-[10px] font-semibold tracking-[0.08em] text-slate-400">
              CAMPUS FACILITY SERVICES
            </p>
          </div>
        </Link>

        <div className="flex items-center gap-2 sm:gap-3">
          {role === "mahasiswa" && (
            <>
              <NotifikasiMahasiswa />
              <HubungiAdmin />
            </>
          )}

          <ProfileMenu
            nama={nama}
            email={email}
            role={role}
          />
        </div>
      </div>
    </header>
  );
}
