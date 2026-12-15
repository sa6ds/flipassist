"use client";
import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useUser } from "@/app/hooks/useUser";

/** Renders children only for signed-in users; sends everyone else home. */
export default function AuthGuard({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const user = useUser();

  useEffect(() => {
    if (user === null) router.replace("/");
  }, [router, user]);

  return user ? <>{children}</> : null;
}
