"use client";

import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { api, queryKeys } from "@/api";
import { loginSchema, type LoginInput } from "@/lib/schemas/auth";
import GoogleButton from "@/components/auth/GoogleButton";
import AuthCard, { AuthLink } from "@/components/auth/AuthCard";
import Field from "@/components/form/Field";
import { Input } from "@/components/ui/controls";
import Button from "@/components/ui/Button";
import Alert from "@/components/ui/Alert";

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
    <AuthCard
      title="Logowanie"
      description="Zaloguj się, żeby zobaczyć nabory dopasowane do Twojej firmy."
      onSubmit={handleSubmit((v) => login.mutate(v))}
      footer={
        <>
          Nie masz konta? <AuthLink href="/register">Zarejestruj się</AuthLink>
        </>
      }
    >
      <Field label="Email" error={errors.email?.message}>
        <Input type="email" autoComplete="email" {...register("email")} />
      </Field>

      <Field label="Hasło" error={errors.password?.message}>
        <Input type="password" autoComplete="current-password" {...register("password")} />
      </Field>

      {login.isError && (
        <Alert tone="danger" title="Nie udało się zalogować">
          {login.error.message}
        </Alert>
      )}

      <Button type="submit" block disabled={login.isPending} className="mt-1">
        {login.isPending ? "Loguję…" : "Zaloguj"}
      </Button>

      <GoogleButton />
    </AuthCard>
  );
}
