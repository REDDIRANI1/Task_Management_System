"use client";

import { useRouter } from "next/navigation";
import AuthForm from "@/components/auth-form";
import { useAuth } from "@/lib/auth-context";

export default function LoginPage() {
  const router = useRouter();
  const { login } = useAuth();

  async function handleLogin(email: string, password: string) {
    const res = await fetch("/api/auth/login", {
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

  return <AuthForm mode="login" onSubmit={handleLogin} />;
}
