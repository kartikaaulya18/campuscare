
"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

function CampusLogo() {
  return (
    <div className="mx-auto mb-4 flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-2xl bg-blue-600 shadow-lg shadow-blue-200">
      <svg
        viewBox="0 0 48 48"
        fill="none"
        className="h-11 w-11"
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

export default function Home() {
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleLogin(e) {
    e.preventDefault();
    setMessage("");

    if (!email.trim() || !password) {
      setMessage("Email dan password wajib diisi.");
      return;
    }

    setLoading(true);

    try {
      const response = await fetch("/api/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email,
          password,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        setMessage(data.message || "Login gagal.");
        return;
      }

      if (data.user.role === "admin") {
        router.push("/admin");
      } else {
        router.push("/mahasiswa");
      }
    } catch {
      setMessage("Tidak dapat terhubung ke server.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-slate-50 px-5 py-10">
      <div className="mb-8 text-center">
        <CampusLogo />

        <h1 className="text-3xl font-bold text-slate-800">
          CampusCare
        </h1>

        <p className="mt-2 text-sm text-slate-500">
          Sistem Pengaduan Fasilitas Kampus
        </p>
      </div>

      <div className="w-full max-w-md rounded-2xl border border-slate-100 bg-white p-8 shadow-xl shadow-slate-200/60">
        <h2 className="text-xl font-bold text-slate-800">
          Selamat Datang!
        </h2>

        <p className="mb-7 mt-1 text-sm text-slate-500">
          Silakan masuk menggunakan akun CampusCare Anda.
        </p>

        <form onSubmit={handleLogin} autoComplete="off">
          <div className="mb-5">
            <label className="mb-2 block text-sm font-semibold text-slate-700">
              Email
            </label>

            <input
              type="email"
              name="campuscare-login-email"
              autoComplete="off"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Masukkan email"
              className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm text-slate-800 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            />
          </div>

          <div className="mb-6">
            <label className="mb-2 block text-sm font-semibold text-slate-700">
              Password
            </label>

            <input
              type="password"
              name="campuscare-login-password"
              autoComplete="new-password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Masukkan password"
              className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm text-slate-800 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            />
          </div>

          {message && (
            <p className="mb-4 rounded-lg bg-red-50 p-3 text-sm text-red-600">
              {message}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-xl bg-blue-600 py-3 font-semibold text-white shadow-lg shadow-blue-200 transition hover:bg-blue-700 disabled:opacity-60"
          >
            {loading ? "Memproses..." : "Masuk"}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-slate-500">
          Belum punya akun?{" "}
          <Link
            href="/register"
            className="font-semibold text-blue-600 hover:underline"
          >
            Daftar sekarang
          </Link>
        </p>
      </div>

      <p className="mt-7 text-center text-xs text-slate-400">
        © 2026 CampusCare. Sistem Informasi Pengaduan Fasilitas Kampus.
      </p>
    </main>
  );
}
