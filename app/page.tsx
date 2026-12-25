"use client";

import type { FormEvent } from "react";
import { useRouter } from "next/navigation";
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
} from "firebase/auth";
import { auth } from "../lib/firebase";

import Image from "next/image";
import { useEffect, useState } from "react";

const slides = [
  { file: "saka.JPG", alt: "Bukayo Saka", caption: ["Call the", "lineup."] },
  { file: "gabi (1).JPG", alt: "Gabriel celebrating", caption: ["Back your", "picks."] },
  { file: "rice.JPG", alt: "Declan Rice", caption: ["Play for 15pts every", "matchday"] },
  { file: "havertz.JPG", alt: "Kai Havertz", caption: ["Share your", "XI."] },
  { file: "shirt.JPG", alt: "Arsenal home shirt", caption: ["Climb the", "table."] },
];

const fieldClass =
  "mt-2 block w-full rounded-xl border border-[#d4c8c5] bg-white px-4 py-3 text-base focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#ae1830]";

const primaryClass =
  "w-full rounded-xl bg-[#ae1830] px-5 py-3.5 font-semibold text-white enabled:hover:bg-[#8e1226] disabled:opacity-60";

type Panel = "intro" | "signup" | "login";

export default function HomePage() {
  const [activeSlide, setActiveSlide] = useState(0);
  const [paused, setPaused] = useState(false);
  const [panel, setPanel] = useState<Panel>("intro");
const [showPassword, setShowPassword] = useState(false);

  const isSignup = panel === "signup";

  const router = useRouter();
const [authBusy, setAuthBusy] = useState(false);
const [authError, setAuthError] = useState("");

async function handleAuthSubmit(event: FormEvent<HTMLFormElement>) {
  event.preventDefault();
  if (authBusy) return;

  const data = new FormData(event.currentTarget);
  const email = String(data.get("email") ?? "").trim();
  const password = String(data.get("password") ?? "");



  setAuthBusy(true);
  setAuthError("");

  try {
   if (isSignup) {
  await createUserWithEmailAndPassword(auth, email, password);
router.replace("/onboarding?welcome=signup");
} else {
  await signInWithEmailAndPassword(auth, email, password);
  router.replace("/fixtures?welcome=login");
}
  } catch {
    setAuthError(
      isSignup
        ? "Couldn’t create your account. Check your details or try logging in."
        : "Couldn’t log in. Check your email and password and try again.",
    );
    setAuthBusy(false);
  }
}

  useEffect(() => {
    if (paused || panel !== "intro") return;

    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const timer = window.setInterval(() => {
      if (!motion.matches) {
        setActiveSlide((current) => (current + 1) % slides.length);
      }
    }, 5000);

    return () => window.clearInterval(timer);
  }, [paused, panel]);

  function openPanel(nextPanel: Panel) {
  setAuthError("");
  setShowPassword(false);
  setPanel(nextPanel);
}

  return (
    <main className="grid min-h-dvh place-items-center bg-[#200b12] p-3 sm:p-8">
      <div className="grid w-full max-w-6xl overflow-hidden rounded-[0rem] bg-[#fffaf7] text-[#211016] md:grid-cols-[1.1fr_1fr]">
        <section
          aria-label="Arsenal photos"
          className="relative isolate m-2 min-h-[300px] overflow-hidden  bg-[#4c1020] md:min-h-[610px]"
        >
          <div
            className="absolute inset-0 flex transition-transform duration-700 ease-out motion-reduce:transition-none"
            style={{ transform: `translateX(-${activeSlide * 100}%)` }}
          >
            {slides.map((slide, index) => (
              <div
                key={slide.file}
                aria-hidden={index !== activeSlide}
                className="relative h-full w-full shrink-0"
              >
                <Image
                  src={`/arsenal/${encodeURIComponent(slide.file)}`}
                  alt={slide.alt}
                  fill
                  loading={index === 0 ? "eager" : "lazy"}
                  sizes="(min-width: 1200px) 610px, (min-width: 768px) 55vw, 100vw"
                  className="object-cover object-[center_30%]"
                />
              </div>
            ))}
          </div>

          <div className="pointer-events-none absolute inset-0 bg-linear-to-t from-black/90 via-black/10 to-transparent" />

          <div className="absolute inset-x-0 bottom-0 p-5 text-white sm:p-8">
            <p
              key={activeSlide}
              className="text-4xl  font-black leading-none tracking-tight motion-safe:animate-[matchday-enter_450ms_ease-out_both] sm:text-6xl"
            >
            {slides[activeSlide].caption[0]}{" "}
<span className="matchday-italic">
  {slides[activeSlide].caption[1]}
</span>
            </p>

            <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
              <div className="flex" role="group" aria-label="Choose a photo">
                {slides.map((slide, index) => (
                  <button
                    key={slide.file}
                    type="button"
                    aria-label={slide.alt}
                    aria-pressed={index === activeSlide}
                    onClick={() => {
                      setPaused(true);
                      setActiveSlide(index);
                    }}
                    className="grid size-11 place-items-center rounded-full focus-visible:outline-2 focus-visible:outline-white"
                  >
                    <span
                      className={`h-1.5 rounded-full ${
                        index === activeSlide ? "w-6 bg-white" : "w-3 bg-white/60"
                      }`}
                    />
                  </button>
                ))}
              </div>

              {panel === "intro" && (
                <button
                  type="button"
                  onClick={() => setPaused((current) => !current)}
                  className="min-h-11 rounded-full bg-black/40 px-4 text-sm motion-reduce:hidden"
                >
                  {paused ? "Play" : "Pause"}
                </button>
              )}
            </div>
          </div>
        </section>

        <section className="flex items-center px-6 py-10 sm:px-12">
          <div
            key={panel}
            className="mx-auto w-full max-w-sm motion-safe:animate-[matchday-enter_350ms_ease-out_both]"
          >
            {panel === "intro" ? (
              <>
       <h1 className="text-5xl leading-none tracking-[-0.065em] sm:text-6xl">
  <span
    style={{
      fontFamily: "var(--font-fira-light-italic), sans-serif",
      fontWeight: 300,
      fontStyle: "italic",
    }}
  >
    Matchday
  </span>{" "}
  <span className="text-[#ae1830]">XI</span>
</h1>
                <p className="mt-5 text-lg leading-relaxed  text-[#604c51]">
                  Predict Arsenal’s starting XI, share your lineup and see where
                  you rank in your group.
                </p>

                <div className="mt-8 grid gap-3">
                  <button
                    type="button"
                    className={primaryClass}
                onClick={() => {
  setAuthError("");
  setPanel("signup");
}}
                  >
                    Sign up
                  </button>

                  <button
                    type="button"
                 onClick={() => {
  setAuthError("");
  setPanel("login");
}}
                    className="w-full rounded-xl border border-[#d4c8c5] px-5 py-3.5 font-semibold hover:bg-[#f3e9e6]"
                  >
                    Log in
                  </button>
                </div>
              </>
            ) : (
              <>
                <button
                  type="button"
                onClick={() => {
  setAuthError("");
  setPanel("intro");
}}
                  className="mb-6 text-sm font-semibold text-[#8e1226] underline"
                >
                  Back to Matchday XI
                </button>

                <h1 className="text-4xl font-black tracking-tight">
                  {isSignup ? "Create your account" : "Welcome back"}
                </h1>

                <form
                  className="mt-6 space-y-4"
                onSubmit={handleAuthSubmit}
                >
                  <label className="block text-sm font-semibold">
                    Email
                    <input
                      type="email"
                      name="email"
                      autoComplete="email"
                      required
                      className={fieldClass}
                    />
                  </label>

                  <div>
  <label htmlFor="auth-password" className="block text-sm font-semibold">
    Password
  </label>

  <div className="relative">
    <input
      id="auth-password"
      name="password"
      type={showPassword ? "text" : "password"}
      autoComplete={isSignup ? "new-password" : "current-password"}
      minLength={isSignup ? 6 : undefined}
      required
      className={`${fieldClass} pr-20`}
    />

    <button
      type="button"
      onClick={() => setShowPassword((visible) => !visible)}
      aria-label={showPassword ? "Hide password" : "Show password"}
      className="absolute inset-y-0 right-0 px-4 text-sm text-[#8e1226]"
    >
      {showPassword ? "Hide" : "Show"}
    </button>
  </div>
</div>

             
            <button type="submit" disabled={authBusy} className={primaryClass}>
  {authBusy ? "Please wait…" : isSignup ? "Create account" : "Log in"}
</button>

{authError && (
  <p role="alert" className="text-sm text-[#ae1830]">
    {authError}
  </p>
)}
                </form>

    
              </>
            )}
          </div>
        </section>
      </div>
    </main>
  );
}