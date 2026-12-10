
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function EditProfilMahasiswa({ user }) {
  const [open, setOpen] = useState(false);
  const [nama, setNama] = useState(user.nama || "");
  const [email, setEmail] = useState(user.email || "");
  const [passwordLama, setPasswordLama] = useState("");
  const [passwordBaru, setPasswordBaru] = useState("");
  const [konfirmasiPassword, setKonfirmasiPassword] = useState("");

  const [showPasswordLama, setShowPasswordLama] = useState(false);
  const [showPasswordBaru, setShowPasswordBaru] = useState(false);
  const [showKonfirmasi, setShowKonfirmasi] = useState(false);

  const [loading, setLoading] = useState(false);
  const router = useRouter();

  async function handleSubmit(e) {
    e.preventDefault();

    if (!nama.trim() || !email.trim()) {
      alert("Nama dan email wajib diisi.");
      return;
    }

    if (passwordBaru && passwordBaru !== konfirmasiPassword) {
      alert("Konfirmasi password baru tidak sama.");
      return;
    }

    setLoading(true);

    try {
      const response = await fetch("/api/profil", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          nama,
          email,
          passwordLama,
          passwordBaru,
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Gagal memperbarui profil.");
      }

      alert("Profil berhasil diperbarui!");
      alert("Nama yang diterima dari server: " + result.user?.nama);

      setOpen(false);
      setPasswordLama("");
      setPasswordBaru("");
      setKonfirmasiPassword("");

      setShowPasswordLama(false);
      setShowPasswordBaru(false);
      setShowKonfirmasi(false);

      router.refresh();
    } catch (error) {
      alert(error.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-bold text-white transition hover:bg-blue-700"
      >
        Edit Profil
      </button>

      {open && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center overflow-y-auto bg-slate-950/60 p-4">
          <div className="my-auto w-full max-w-xl rounded-2xl bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-100 px-6 py-5">
              <div>
                <h2 className="text-xl font-extrabold text-slate-900">
                  Edit Profil
                </h2>
                <p className="mt-1 text-sm text-slate-500">
                  Perbarui informasi akun kamu.
                </p>
              </div>

              <button
                type="button"
                onClick={() => setOpen(false)}
                className="rounded-lg px-3 py-2 text-xl text-slate-400 hover:bg-slate-100 hover:text-slate-700"
              >
                ×
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5 p-6">
              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Nama Lengkap
                </label>
                <input
                  type="text"
                  value={nama}
                  onChange={(e) => setNama(e.target.value)}
                  required
                  className="w-full rounded-xl border border-slate-300 px-4 py-3 text-sm text-slate-800 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Alamat Email
                </label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  className="w-full rounded-xl border border-slate-300 px-4 py-3 text-sm text-slate-800 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                />
              </div>

              <div className="rounded-xl border border-blue-100 bg-blue-50/60 p-4">
                <h3 className="font-bold text-slate-800">
                  Ganti Password
                </h3>

                <p className="mt-1 text-xs leading-5 text-slate-500">
                  Kosongkan bagian ini jika tidak ingin mengganti password.
                </p>

                <div className="mt-4 space-y-4">
                  <div>
                    <label className="mb-2 block text-sm font-semibold text-slate-700">
                      Password Lama
                    </label>

                    <div className="relative">
                      <input
                        type={showPasswordLama ? "text" : "password"}
                        value={passwordLama}
                        onChange={(e) => setPasswordLama(e.target.value)}
                        autoComplete="current-password"
                        className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 pr-12 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                        placeholder="Masukkan password lama"
                      />

                      <button
                        type="button"
                        onClick={() => setShowPasswordLama(!showPasswordLama)}
                        aria-label={showPasswordLama ? "Sembunyikan password" : "Lihat password"}
                        className="absolute inset-y-0 right-3 text-slate-500 hover:text-blue-600"
                      >
                        {showPasswordLama ? "🙈" : "👁"}
                      </button>
                    </div>
                  </div>

                  <div>
                    <label className="mb-2 block text-sm font-semibold text-slate-700">
                      Password Baru
                    </label>

                    <div className="relative">
                      <input
                        type={showPasswordBaru ? "text" : "password"}
                        value={passwordBaru}
                        onChange={(e) => setPasswordBaru(e.target.value)}
                        autoComplete="new-password"
                        minLength={8}
                        className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 pr-12 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                        placeholder="Minimal 8 karakter"
                      />

                      <button
                        type="button"
                        onClick={() => setShowPasswordBaru(!showPasswordBaru)}
                        aria-label={showPasswordBaru ? "Sembunyikan password" : "Lihat password"}
                        className="absolute inset-y-0 right-3 text-slate-500 hover:text-blue-600"
                      >
                        {showPasswordBaru ? "🙈" : "👁"}
                      </button>
                    </div>
                  </div>

                  <div>
                    <label className="mb-2 block text-sm font-semibold text-slate-700">
                      Konfirmasi Password Baru
                    </label>

                    <div className="relative">
                      <input
                        type={showKonfirmasi ? "text" : "password"}
                        value={konfirmasiPassword}
                        onChange={(e) => setKonfirmasiPassword(e.target.value)}
                        autoComplete="new-password"
                        className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 pr-12 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                        placeholder="Ulangi password baru"
                      />

                      <button
                        type="button"
                        onClick={() => setShowKonfirmasi(!showKonfirmasi)}
                        aria-label={showKonfirmasi ? "Sembunyikan password" : "Lihat password"}
                        className="absolute inset-y-0 right-3 text-slate-500 hover:text-blue-600"
                      >
                        {showKonfirmasi ? "🙈" : "👁"}
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              <div className="flex flex-col-reverse gap-3 pt-2 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  disabled={loading}
                  className="rounded-xl border border-slate-300 px-5 py-3 text-sm font-bold text-slate-600 transition hover:bg-slate-50 disabled:opacity-50"
                >
                  Batal
                </button>

                <button
                  type="submit"
                  disabled={loading}
                  className="rounded-xl bg-blue-600 px-5 py-3 text-sm font-bold text-white transition hover:bg-blue-700 disabled:opacity-50"
                >
                  {loading ? "Menyimpan..." : "Simpan Perubahan"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
