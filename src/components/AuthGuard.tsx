"use client";

import { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";

const publicPaths = ["/login", "/register"];

export function AuthGuard({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();

  useEffect(() => {
    const auth = window.localStorage.getItem("ecogrid_auth");
    let parsed: { isAdmin?: boolean } | null = null;

    if (auth) {
      try {
        parsed = JSON.parse(auth);
      } catch {
        parsed = null;
      }
    }

    if (publicPaths.includes(pathname)) {
      if (parsed) {
        router.replace("/dashboard");
      }
      return;
    }

    if (!parsed) {
      router.replace("/login");
    }
  }, [pathname, router]);

  return <>{children}</>;
}
