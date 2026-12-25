import Link from "next/link";
import AccountToast from "../AppToast";

export default async function FixturesPage({
  searchParams,
}: {
  searchParams: Promise<{ welcome?: string | string[] }>;
}) {
  const { welcome } = await searchParams;
  return (
    <main className="min-h-dvh bg-[rgb(32,11,18)] px-5 py-10 text-[#211016] sm:py-16">
      <div className="mx-auto max-w-xl">
   {welcome === "login" && (
  <AccountToast
    title="Login successful."
    detail="Start your prediction."
    returnTo="/fixtures"
  />
)}


        <h1 className="text-4xl text-white">Fixtures</h1>
        
        <section className="mt-6 rounded-lg bg-[#fffaf7] p-6 sm:p-8">
          <p className="text-sm text-[#604c51]">Sample fixture</p>
          <h2 className="mt-2 text-3xl leading-tight">Arsenal vs Chelsea</h2>

          <dl className="mt-6 grid grid-cols-2 gap-4 border-y border-[#e3d7d5] py-4">
            <div>
              <dt className="text-sm text-[#604c51]">Kickoff</dt>
              <dd className="mt-1">6:30 PM WAT</dd>
            </div>
            <div>
              <dt className="text-sm text-[#604c51]">Picks close</dt>
              <dd className="mt-1">4:30 PM WAT</dd>
            </div>
          </dl>

          <Link
            href="/predict"
            className="mt-6 block rounded-md bg-[#ae1830] px-5 py-3.5 text-center text-white hover:bg-[#8e1226]"
          >
            Pick XI
          </Link>
        </section>
      </div>
    </main>
  );
}