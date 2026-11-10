"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { api, queryKeys } from "@/api";
import { loginSchema, type LoginInput } from "@/lib/schemas/auth";
import GoogleButton from "@/components/auth/GoogleButton";

export default function LoginPage() {
  const router = useRouter();
  const queryClient = useQueryClient();

  const { register, handleSubmit, formState: { errors } } = useForm<LoginInput>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "", password: "" },
  });

  const login = useMutation({
    mutationFn: (values: LoginInput) => api.auth.login(values),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: queryKeys.auth.me });
      router.push("/calls");
    },
  });

  return (
    <form onSubmit={handleSubmit((v) => login.mutate(v))} className="flex max-w-sm flex-col gap-3">
      <h1 className="text-2xl font-bold">Logowanie</h1>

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

      {login.isError && <p className="text-red-600">{login.error.message}</p>}

      <button type="submit" className="border px-3 py-1" disabled={login.isPending}>
        {login.isPending ? "Loguję…" : "Zaloguj"}
      </button>

      <GoogleButton />

      <Link href="/register" className="text-sm underline">Nie masz konta? Zarejestruj się</Link>
    </form>
  );
}