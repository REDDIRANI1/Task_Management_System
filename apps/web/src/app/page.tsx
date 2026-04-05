"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/lib/auth-context";
import { getAuthRedirectPath } from "@/lib/auth-routing";

export default function HomePage() {
  const { isAuthReady, isAuthenticated } = useAuth();
  const router = useRouter();

  useEffect(() => {
    const redirectPath = getAuthRedirectPath({
      isAuthReady,
      isAuthenticated,
      page: "home",
    });

    if (redirectPath) {
      router.replace(redirectPath);
    }
  }, [isAuthReady, isAuthenticated, router]);

  return null;
}
