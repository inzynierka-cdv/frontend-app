"use client";

import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import { api } from "@/api";
import { registerSchema, type RegisterInput } from "@/lib/schemas/auth";
import GoogleButton from "@/components/auth/GoogleButton";
import AuthCard, { AuthLink } from "@/components/auth/AuthCard";
import Field from "@/components/form/Field";
import { Input } from "@/components/ui/controls";
import Button from "@/components/ui/Button";
import Alert from "@/components/ui/Alert";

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
    <AuthCard
      title="Rejestracja"
      description="Załóż konto, żeby zapisać dane firmy i dobierać nabory."
      onSubmit={handleSubmit((v) => signUp.mutate(v))}
      footer={
        <>
          Masz konto? <AuthLink href="/login">Zaloguj się</AuthLink>
        </>
      }
    >
      <Field label="Email" error={errors.email?.message}>
        <Input type="email" autoComplete="email" {...register("email")} />
      </Field>

      <Field label="Hasło" hint="Co najmniej 8 znaków." error={errors.password?.message}>
        <Input type="password" autoComplete="new-password" {...register("password")} />
      </Field>

      <Field label="Powtórz hasło" error={errors.confirmPassword?.message}>
        <Input type="password" autoComplete="new-password" {...register("confirmPassword")} />
      </Field>

      {signUp.isError && (
        <Alert tone="danger" title="Nie udało się założyć konta">
          {signUp.error.message}
        </Alert>
      )}

      <Button type="submit" block disabled={signUp.isPending} className="mt-1">
        {signUp.isPending ? "Zakładam konto…" : "Zarejestruj"}
      </Button>

      <GoogleButton text="signup_with" />
    </AuthCard>
  );
}
