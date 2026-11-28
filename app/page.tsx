import { Suspense } from "react";
import { createClient } from "@/utils/supabase/server";
import { cookies } from "next/headers";

type Scan = {
  id: string;
  assessment_code: string | null;
  patient_code: string | null;
  created_at: string | null;
  storage_path: string | null;
  file_name: string | null;
  content_type: string | null;
  size_bytes: number | null;
  image_stage: string | null;
  image_prob: number | null;
  model_version: string | null;
};

export default function Page() {
  return (
    <main className="min-h-screen bg-slate-950 text-slate-100">
      <header className="border-b border-slate-800 bg-slate-900/70">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-5">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.25em] text-cyan-400">Team Decepticons</p>
            <h1 className="mt-1 text-2xl font-bold tracking-tight">CystStage AI</h1>
            <p className="mt-1 text-sm text-slate-400">Hydatid cyst scan workspace</p>
          </div>
          <span className="rounded-full border border-cyan-900 bg-cyan-950/50 px-3 py-1 text-xs text-cyan-300">Supabase connected app</span>
        </div>
      </header>

      <section className="mx-auto max-w-6xl px-6 py-10">
        <div className="mb-8">
          <h2 className="text-xl font-semibold">CT scan records</h2>
          <p className="mt-1 text-sm text-slate-400">Recent records from public.ct_scans</p>
        </div>
        <Suspense fallback={<p className="rounded-xl border border-slate-800 bg-slate-900 p-6 text-slate-400">Loading scan records…</p>}>
          <Scans />
        </Suspense>
      </section>
    </main>
  );
}

async function Scans() {
  const cookieStore = await cookies();
  const supabase = createClient(cookieStore);

  const { data, error } = await supabase
    .from("ct_scans")
    .select("id, assessment_code, patient_code, created_at, storage_path, file_name, content_type, size_bytes, image_stage, image_prob, model_version")
    .order("created_at", { ascending: false })
    .limit(25);

  if (error) {
    return (
      <div className="rounded-xl border border-rose-900/70 bg-rose-950/30 p-6">
        <h3 className="font-semibold text-rose-300">Could not load CT scan records</h3>
        <p className="mt-2 text-sm text-rose-200">{error.message}</p>
        <p className="mt-3 text-xs text-slate-400">Check the Render Supabase URL/key and the SELECT policy on public.ct_scans. Do not expose a service-role key in browser code.</p>
      </div>
    );
  }

  const scans = (data ?? []) as Scan[];

  if (scans.length === 0) {
    return (
      <div className="rounded-xl border border-slate-800 bg-slate-900 p-8 text-center">
        <p className="font-medium">No CT scan records found</p>
        <p className="mt-2 text-sm text-slate-400">The table is reachable, but it currently returns no rows for this session.</p>
      </div>
    );
  }

  return (
    <>
      <div className="mb-5 grid gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-slate-800 bg-slate-900 p-5">
          <p className="text-sm text-slate-400">Records displayed</p>
          <p className="mt-2 text-3xl font-semibold">{scans.length}</p>
        </div>
        <div className="rounded-xl border border-slate-800 bg-slate-900 p-5">
          <p className="text-sm text-slate-400">Classified scans</p>
          <p className="mt-2 text-3xl font-semibold">{scans.filter((scan) => scan.image_stage).length}</p>
        </div>
        <div className="rounded-xl border border-slate-800 bg-slate-900 p-5">
          <p className="text-sm text-slate-400">Model versions present</p>
          <p className="mt-2 text-3xl font-semibold">{new Set(scans.map((scan) => scan.model_version).filter(Boolean)).size}</p>
        </div>
      </div>

      <div className="overflow-hidden rounded-xl border border-slate-800 bg-slate-900">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[850px] text-left text-sm">
            <thead className="bg-slate-800/70 text-xs uppercase tracking-wide text-slate-400">
              <tr>
                <th className="px-5 py-4 font-medium">Scan</th>
                <th className="px-5 py-4 font-medium">Assessment</th>
                <th className="px-5 py-4 font-medium">Patient code</th>
                <th className="px-5 py-4 font-medium">AI stage</th>
                <th className="px-5 py-4 font-medium">Probability</th>
                <th className="px-5 py-4 font-medium">Created</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800">
              {scans.map((scan) => (
                <tr key={scan.id} className="hover:bg-slate-800/40">
                  <td className="px-5 py-4">
                    <p className="font-medium text-slate-100">{scan.file_name || "Unnamed scan"}</p>
                    <p className="mt-1 max-w-[220px] truncate text-xs text-slate-500" title={scan.storage_path || ""}>{scan.storage_path || scan.id}</p>
                  </td>
                  <td className="px-5 py-4 text-slate-300">{scan.assessment_code || "—"}</td>
                  <td className="px-5 py-4 text-slate-300">{scan.patient_code || "—"}</td>
                  <td className="px-5 py-4">
                    {scan.image_stage ? <span className="rounded-md border border-cyan-900 bg-cyan-950/60 px-2 py-1 font-semibold text-cyan-300">{scan.image_stage}</span> : <span className="text-slate-500">Pending</span>}
                  </td>
                  <td className="px-5 py-4 tabular-nums text-slate-300">{typeof scan.image_prob === "number" ? `${(scan.image_prob * 100).toFixed(1)}%` : "—"}</td>
                  <td className="px-5 py-4 text-slate-400">{scan.created_at ? new Date(scan.created_at).toLocaleString() : "—"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
      <p className="mt-4 text-xs text-slate-500">Showing up to 25 recent records. Image files are referenced by storage_path; a Storage bucket and access policy are needed to preview the JPGs.</p>
    </>
  );
}
