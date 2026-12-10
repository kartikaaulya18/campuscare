
import { redirect } from "next/navigation";
import { getSession } from "../../../../lib/auth";
import { sql } from "../../../../lib/db";
import Header from "../../../components/Header";
import FormPengumuman from "../../../components/FormPengumuman";
import Link from "next/link";

export default async function AdminPengumumanPage() {
  const session = await getSession();

  if (!session || session.role !== "admin") {
    redirect("/");
  }

  const users = await sql`
    SELECT nama, email
    FROM users
    WHERE id = ${session.userId}
    LIMIT 1
  `;

  if (users.length === 0) {
    redirect("/");
  }

  const user = users[0];

  return (
    <main className="min-h-screen bg-[#f5f8fc]">
      <Header
        nama={user.nama}
        email={user.email}
        role={session.role}
      />

      <div className="mx-auto max-w-7xl px-5 py-8 sm:px-8">


        <section className="mt-6 rounded-3xl bg-gradient-to-r from-[#102544] via-[#153968] to-[#1761a9] px-7 py-8 text-white shadow-md sm:px-10">
          <p className="text-xs font-bold uppercase tracking-wider text-blue-200">
            Manajemen Informasi
          </p>

          <h1 className="mt-2 text-2xl font-bold sm:text-3xl">
            Kelola Pengumuman
          </h1>

          <p className="mt-3 max-w-2xl text-sm leading-7 text-blue-100">
            Buat dan kelola informasi kampus yang akan ditampilkan
            kepada seluruh mahasiswa melalui dashboard CampusCare.
          </p>
        </section>

        <section className="mt-8">
          <FormPengumuman />
        </section>
      </div>
    </main>
  );
}
