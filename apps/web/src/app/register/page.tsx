"use client";

import { useRouter } from "next/navigation";
import AuthForm from "@/components/auth-form";
import { useAuth } from "@/lib/auth-context";

export default function RegisterPage() {
  const router = useRouter();
  const { login } = useAuth();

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

  return <AuthForm mode="register" onSubmit={handleRegister} />;
}
