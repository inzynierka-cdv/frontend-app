"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import { api } from "@/api";
import { registerSchema, type RegisterInput } from "@/lib/schemas/auth";
import GoogleButton from "@/components/auth/GoogleButton";

export default function RegisterPage() {
  const router = useRouter();

  const { register, handleSubmit, formState: { errors } } = useForm<RegisterInput>({
    resolver: zodResolver(registerSchema),
    defaultValues: { email: "", password: "", confirmPassword: "" },
  });

  const signUp = useMutation({
    mutationFn: (v: RegisterInput) => api.auth.register({ email: v.email, password: v.password }),
    onSuccess: () => router.push("/login"),
  });

  return (
    <form onSubmit={handleSubmit((v) => signUp.mutate(v))} className="flex max-w-sm flex-col gap-3">
      <h1 className="text-2xl font-bold">Rejestracja</h1>

      <label className="flex flex-col gap-1">
        Email
        <input type="email" className="border p-1" {...register("email")} />
        {errors.email && <span className="text-sm text-red-600">{errors.email.message}</span>}
      </label>

      <label className="flex flex-col gap-1">
        Hasło
        <input type="password" className="border p-1" {...register("password")} />
        {errors.password && <span className="text-sm text-red-600">{errors.password.message}</span>}
      </label>

      <label className="flex flex-col gap-1">
        Powtórz hasło
        <input type="password" className="border p-1" {...register("confirmPassword")} />
        {errors.confirmPassword && (
          <span className="text-sm text-red-600">{errors.confirmPassword.message}</span>
        )}
      </label>

      {signUp.isError && <p className="text-red-600">{signUp.error.message}</p>}

      <button type="submit" className="border px-3 py-1" disabled={signUp.isPending}>
        {signUp.isPending ? "Zakładam konto…" : "Zarejestruj"}
      </button>

      <GoogleButton label="Zarejestruj przez Google" />

      <Link href="/login" className="text-sm underline">Masz konto? Zaloguj się</Link>
    </form>
  );
}