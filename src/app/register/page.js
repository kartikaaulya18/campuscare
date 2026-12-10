
"use client";

import { useState } from "react";
import Link from "next/link";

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

export default function RegisterPage() {
  const [nama, setNama] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [konfirmasi, setKonfirmasi] = useState("");
  const [message, setMessage] = useState("");
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(false);

  async function handleRegister(e) {
    e.preventDefault();

    setMessage("");
    setSuccess(false);

    if (password !== konfirmasi) {
      setMessage("Konfirmasi password tidak cocok.");
      return;
    }

    if (password.length < 8) {
      setMessage("Password minimal 8 karakter.");
      return;
    }

    setLoading(true);

    try {
      const response = await fetch("/api/register", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          nama,
          email,
          password,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        setMessage(data.message || "Pendaftaran gagal.");
        return;
      }

      setSuccess(true);
      setMessage("Pendaftaran berhasil! Silakan masuk menggunakan akun baru.");

      setNama("");
      setEmail("");
      setPassword("");
      setKonfirmasi("");
    } catch (error) {
      setMessage("Tidak dapat terhubung ke server.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen bg-slate-50 flex flex-col items-center justify-center px-5 py-10">

      {/* Logo */}
      <div className="text-center mb-8">
        <CampusLogo />

        <h1 className="text-3xl font-bold text-slate-800">
          CampusCare
        </h1>

        <p className="mt-2 text-sm text-slate-500">
          Buat akun mahasiswa baru
        </p>
      </div>

      {/* Register Card */}
      <div className="w-full max-w-md rounded-2xl border border-slate-100 bg-white p-8 shadow-xl shadow-slate-200/60">

        <h2 className="text-xl font-bold text-slate-800">
          Daftar Akun
        </h2>

        <p className="mt-1 mb-6 text-sm text-slate-500">
          Lengkapi data berikut untuk membuat akun.
        </p>

        <form onSubmit={handleRegister} autoComplete="off">

          {/* Nama */}
          <div className="mb-5">
            <label className="mb-2 block text-sm font-semibold text-slate-700">
              Nama Lengkap
            </label>

            <input
              type="text"
              name="campuscare-register-name"
              autoComplete="off"
              required
              value={nama}
              onChange={(e) => setNama(e.target.value)}
              placeholder="Masukkan nama lengkap"
              className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm text-slate-800 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            />
          </div>

          {/* Email */}
          <div className="mb-5">
            <label className="mb-2 block text-sm font-semibold text-slate-700">
              Email
            </label>

            <input
              type="email"
              name="campuscare-register-email"
              autoComplete="off"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Masukkan email aktif"
              className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm text-slate-800 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            />
          </div>

          {/* Password */}
          <div className="mb-5">
            <label className="mb-2 block text-sm font-semibold text-slate-700">
              Password
            </label>

            <input
              type="password"
              name="campuscare-register-password"
              autoComplete="new-password"
              required
              minLength={8}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Minimal 8 karakter"
              className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm text-slate-800 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            />
          </div>

          {/* Konfirmasi Password */}
          <div className="mb-6">
            <label className="mb-2 block text-sm font-semibold text-slate-700">
              Konfirmasi Password
            </label>

            <input
              type="password"
              name="campuscare-confirm-password"
              autoComplete="new-password"
              required
              value={konfirmasi}
              onChange={(e) => setKonfirmasi(e.target.value)}
              placeholder="Ulangi password"
              className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm text-slate-800 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            />
          </div>

          {/* Pesan */}
          {message && (
            <p className={`mb-4 rounded-lg p-3 text-sm ${
              success
                ? "bg-green-50 text-green-700"
                : "bg-red-50 text-red-600"
            }`}>
              {message}
            </p>
          )}

          {/* Tombol Daftar */}
          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-xl bg-blue-600 py-3 font-semibold text-white transition hover:bg-blue-700 disabled:opacity-60"
          >
            {loading ? "Mendaftarkan..." : "Daftar Sekarang"}
          </button>

        </form>

        {/* Link Login */}
        <p className="mt-6 text-center text-sm text-slate-500">
          Sudah punya akun?{" "}
          <Link
            href="/"
            className="font-semibold text-blue-600 hover:underline"
          >
            Masuk di sini
          </Link>
        </p>

      </div>

    </main>
  );
}
