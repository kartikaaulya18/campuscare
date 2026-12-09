
"use client";

import Link from "next/link";
import ProfileMenu from "./ProfileMenu";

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

        <ProfileMenu
          nama={nama}
          email={email}
          role={role}
        />
      </div>
    </header>
  );
}
