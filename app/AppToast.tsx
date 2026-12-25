"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

export default function AccountToast({
  title,
  detail,
  returnTo,
}: {
  title: string;
  detail?: string;
  returnTo: string;
}) {
  const [visible, setVisible] = useState(true);
  const router = useRouter();

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setVisible(false);
      router.replace(returnTo, { scroll: false });
    }, 3000);

    return () => window.clearTimeout(timer);
  }, [router, returnTo]);

  if (!visible) return null;

  return (
    <div
      role="status"
      className="pointer-events-none fixed inset-x-4 top-4 z-50 rounded-md bg-[#fffaf7] px-4 py-3 text-[#211016] shadow-lg sm:left-auto sm:right-6 sm:top-6"
    >
      <p className="font-semibold">{title}</p>
      {detail && <p className="text-sm text-[#604c51]">{detail}</p>}
    </div>
  );
}