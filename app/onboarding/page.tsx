"use client";

import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import { useRouter } from "next/navigation";
import { onAuthStateChanged } from "firebase/auth";
import { doc, getDoc, setDoc } from "firebase/firestore";
import { auth, db } from "../../lib/firebase";
import AccountToast from "../AppToast";

const avatars = [
  { id: "ball", icon: "⚽", label: "Football" },
  { id: "boot", icon: "👟", label: "Boot" },
  { id: "scarf", icon: "🧣", label: "Scarf" },
  { id: "glove", icon: "🧤", label: "Glove" },
] as const;

type AvatarId = (typeof avatars)[number]["id"];

export default function OnboardingPage() {
  const router = useRouter();
  const [ready, setReady] = useState(false);
  const [showSignupToast, setShowSignupToast] = useState(false);
  const [avatar, setAvatar] = useState<AvatarId>("ball");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (!user) {
        router.replace("/");
        return;
      }

      try {
        const profile = await getDoc(doc(db, "profiles", user.uid));
        if (!active) return;

        if (profile.exists()) {
          router.replace("/fixtures");
         } else {
  const welcome = new URLSearchParams(window.location.search).get("welcome");
  setShowSignupToast(welcome === "signup");
  setReady(true);
}
      } catch {
        if (active) {
          setError("Couldn’t load your profile. Refresh to try again.");
        }
      }
    });

    return () => {
      active = false;
      unsubscribe();
    };
  }, [router]);

  async function saveProfile(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const user = auth.currentUser;
    if (!user || saving) return;

    const data = new FormData(event.currentTarget);
    const username = String(data.get("username") ?? "").trim();

    if (!/^[a-zA-Z0-9_]{3,20}$/.test(username)) {
      setError("Use 3–20 letters, numbers or underscores for your username.");
      return;
    }

    setSaving(true);
    setError("");

    try {
      await setDoc(doc(db, "profiles", user.uid), { username, avatar });
      router.replace("/fixtures");
    } catch {
      setError("Couldn’t save your profile. Try again.");
      setSaving(false);
    }
  }

  return (
    <main className="grid min-h-dvh place-items-center bg-[#200b12] p-4">
        {ready && showSignupToast && (
  <AccountToast
    title="Account created successfully."
    returnTo="/onboarding"
  />
)}
      <section className="w-full max-w-sm rounded-lg bg-[#fffaf7] p-6 text-[#211016]">
        <h1 className="text-3xl">Set up your profile</h1>

        {!ready && !error && (
          <p role="status" className="mt-4">Checking your profile…</p>
        )}

        {ready && (
          <form onSubmit={saveProfile} className="mt-6 space-y-5">
            <label className="block">
              Username
              <input
                name="username"
                autoComplete="username"
                required
                minLength={3}
                maxLength={20}
                className="mt-2 w-full rounded-md border border-[#d4c8c5] bg-white px-4 py-3"
              />
            </label>

            <fieldset>
              <legend>Pick an avatar</legend>
              <div className="mt-2 flex gap-2">
                {avatars.map((option) => (
                  <button
                    key={option.id}
                    type="button"
                    aria-label={option.label}
                    aria-pressed={avatar === option.id}
                    onClick={() => setAvatar(option.id)}
                    className="size-12 rounded-md border border-[#d4c8c5] text-xl aria-pressed:border-[#ae1830] aria-pressed:bg-red-50"
                  >
                    {option.icon}
                  </button>
                ))}
              </div>
            </fieldset>

            <button
              type="submit"
              disabled={saving}
              className="w-full rounded-md bg-[#ae1830] px-4 py-3 text-white disabled:opacity-60"
            >
              {saving ? "Saving…" : "Continue to fixtures"}
            </button>
          </form>
        )}

        {error && <p role="alert" className="mt-4 text-[#ae1830]">{error}</p>}
      </section>
    </main>
  );
}