"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import AuthForm from "@/components/auth-form";
import { useAuth } from "@/lib/auth-context";
import { getAuthRedirectPath } from "@/lib/auth-routing";

export default function RegisterPage() {
  const router = useRouter();
  const { isAuthReady, isAuthenticated, login } = useAuth();

  useEffect(() => {
    const redirectPath = getAuthRedirectPath({
      isAuthReady,
      isAuthenticated,
      page: "public-auth",
    });

    if (redirectPath) {
      router.replace(redirectPath);
    }
  }, [isAuthReady, isAuthenticated, router]);

  async function handleRegister(email: string, password: string) {
    const res = await fetch("/api/auth/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify({ email, password }),
    });

    const data = await res.json();
    if (!res.ok) throw new Error(data.message);

    login(data.accessToken);
    router.push("/tasks");
  }

  if (!isAuthReady || isAuthenticated) {
    return null;
  }

  return <AuthForm mode="register" onSubmit={handleRegister} />;
}
