"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

export default function LoginToast() {
  const [visible, setVisible] = useState(true);
  const router = useRouter();

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setVisible(false);
      router.replace("/fixtures", { scroll: false });
    }, 3000);

    return () => window.clearTimeout(timer);
  }, [router]);

  if (!visible) return null;

  return (
    <div
      role="status"
      className="pointer-events-none fixed inset-x-4 top-4 z-50 rounded-md bg-[#fffaf7] px-4 py-3 text-[#211016] shadow-lg sm:left-auto sm:right-6 sm:top-6"
    >
      <p className="font-semibold">Login successful.</p>
      <p className="text-sm text-[#604c51]">Start your prediction.</p>
    </div>
  );
}