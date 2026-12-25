"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import type { ReactNode } from "react";
import { onAuthStateChanged } from "firebase/auth";
import { doc, getDoc } from "firebase/firestore";
import { auth, db } from "../lib/firebase";

const links = [
  { href: "/fixtures", label: "Fixtures" },
  { href: "/predict", label: "Predictions" },
  { href: "/standings", label: "Standings" },
];

const avatarIcons: Record<string, string> = {
  ball: "⚽",
  boot: "👟",
  scarf: "🧣",
  glove: "🧤",
};

const signedInRoutes = [...links.map((link) => link.href), "/profile"];

function isRoute(pathname: string, href: string) {
  return pathname === href || pathname.startsWith(`${href}/`);
}

export default function MatchdayShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const showMenu = signedInRoutes.some((href) => isRoute(pathname, href));

  const [signedIn, setSignedIn] = useState(false);
  const [avatar, setAvatar] = useState("ball");

  useEffect(() => {
    if (!showMenu) return;

    let active = true;

    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (!active) return;

      if (!user) {
        setSignedIn(false);
        setAvatar("ball");
        router.replace("/");
        return;
      }

      setSignedIn(true);

      try {
        const profile = await getDoc(doc(db, "profiles", user.uid));
        if (active && auth.currentUser?.uid === user.uid) {
          const savedAvatar = profile.data()?.avatar;
          setAvatar(typeof savedAvatar === "string" ? savedAvatar : "ball");
        }
      } catch {
        if (active && auth.currentUser?.uid === user.uid) {
          setAvatar("ball");
        }
      }
    });

    return () => {
      active = false;
      unsubscribe();
    };
  }, [showMenu, router]);

  if (!showMenu) return children;

  if (!signedIn) {
    return (
      <main className="grid min-h-dvh place-items-center bg-[#200b12] text-white">
        <p role="status">Checking your session…</p>
      </main>
    );
  }

  return (
    <div className="min-h-dvh bg-[#200b12] pb-24 md:pb-0">
      <header className="border-b border-white/15 bg-[#29131a] text-white">
        <div className="mx-auto grid max-w-5xl grid-cols-[1fr_auto_1fr] items-center px-4 py-3">
          <Link
            href="/fixtures"
            className="col-start-2 text-lg tracking-[0.18em] sm:text-xl"
          >
            THE ARSENAL
          </Link>

          <Link
            href="/profile"
            aria-label="Open profile"
            aria-current={isRoute(pathname, "/profile") ? "page" : undefined}
            className="col-start-3 grid size-11 place-items-center justify-self-end rounded-full border border-white/30 bg-white/10 text-xl hover:bg-white/20"
          >
            <span aria-hidden="true">{avatarIcons[avatar] ?? "⚽"}</span>
          </Link>
        </div>
      </header>

      <nav
        aria-label="Main menu"
        className="fixed inset-x-0 bottom-0 z-40 border-t border-white/15 bg-[#29131a] pb-[env(safe-area-inset-bottom)] text-white md:static md:pb-0"
      >
        <div className="mx-auto grid max-w-xl grid-cols-3">
          {links.map(({ href, label }) => {
            const selected = isRoute(pathname, href);

            return (
              <Link
                key={href}
                href={href}
                aria-current={selected ? "page" : undefined}
                className={`border-b-2 px-2 py-4 text-center text-sm ${
                  selected
                    ? "border-[#ff526b] text-white"
                    : "border-transparent text-white/70 hover:text-white"
                }`}
              >
                {label}
              </Link>
            );
          })}
        </div>
      </nav>

      {children}
    </div>
  );
}