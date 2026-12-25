import Link from "next/link";

export default function PredictPage() {
  return (
    <main className="min-h-dvh bg-[#200b12] px-5 py-10 text-white">
      <div className="mx-auto max-w-xl">
        <Link href="/fixtures" className="text-sm underline">
          Back to fixtures
        </Link>

        <h1 className="mt-6 text-4xl">Pick your XI</h1>
        <p className="mt-3 text-[#e2cfd5]">
          Choose the 11 players you think Mikel Arteta will start.
        </p>
      </div>
    </main>
  );
}