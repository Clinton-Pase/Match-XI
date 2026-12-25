"use client";

import Link from "next/link";
import { useState } from "react";
import { signOut } from "firebase/auth";
import { auth } from "../../lib/firebase";

export default function ProfilePage() {
  const [signingOut, setSigningOut] = useState(false);
  const [error, setError] = useState("");

  async function handleLogout() {
    setSigningOut(true);
    setError("");

    try {
      await signOut(auth);
    } catch {
      setError("Couldn’t log out. Try again.");
      setSigningOut(false);
    }
  }

  return (
    <main className="mx-auto max-w-xl px-5 py-10 text-white">
      <h1 className="text-4xl">Profile</h1>

      <section className="mt-6 rounded-lg bg-[#fffaf7] p-6 text-[#211016]">
        <h2 className="text-2xl">Your points</h2>
        <p className="mt-2 text-[#604c51]">
          Your points will appear here once a prediction is scored.
        </p>

        <Link href="/standings" className="mt-4 inline-block text-[#8e1226] underline">
          View standings
        </Link>
      </section>

      <button
        type="button"
        disabled={signingOut}
        onClick={handleLogout}
        className="mt-6 rounded-md border border-white/30 px-5 py-3 disabled:opacity-60"
      >
        {signingOut ? "Logging out…" : "Log out"}
      </button>

      {error && <p role="alert" className="mt-3 text-red-200">{error}</p>}
    </main>
  );
}