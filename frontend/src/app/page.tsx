import Link from "next/link";
import { Button } from "@/components/ui/Button";

export default function HomePage() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 to-white">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-6">
          <div className="flex items-center gap-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-600 text-white font-bold">
              A
            </div>
            <span className="text-lg font-semibold">Acadine</span>
          </div>
          <div className="flex items-center gap-3">
            <Link href="/login">
              <Button variant="ghost">Login</Button>
            </Link>
            <Link href="/login">
              <Button>Get Started</Button>
            </Link>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-6 py-24 text-center">
        <h1 className="text-5xl font-bold tracking-tight text-slate-900">
          Education management
          <br />
          <span className="text-blue-600">built for coaching institutes</span>
        </h1>
        <p className="mx-auto mt-6 max-w-2xl text-lg text-slate-600">
          Manage students, teachers, batches, attendance, study material, and
          more — all in one platform. Built for Valsad and beyond.
        </p>
        <div className="mt-10 flex justify-center gap-4">
          <Link href="/login">
            <Button size="lg">Start Free Trial</Button>
          </Link>
          <Link href="/login">
            <Button variant="secondary" size="lg">
              Book a Demo
            </Button>
          </Link>
        </div>

        <div className="mt-24 grid gap-8 md:grid-cols-3">
          {[
            { title: "Students & Batches", desc: "Organize students into batches with full lifecycle management." },
            { title: "Attendance", desc: "Daily attendance tracking for teachers and admins." },
            { title: "Study Material", desc: "Upload and share notes, PDFs, and resources." },
          ].map((feature) => (
            <div
              key={feature.title}
              className="rounded-xl border border-slate-200 bg-white p-6 text-left shadow-sm"
            >
              <h3 className="text-lg font-semibold text-slate-900">{feature.title}</h3>
              <p className="mt-2 text-sm text-slate-600">{feature.desc}</p>
            </div>
          ))}
        </div>
      </main>
    </div>
  );
}
