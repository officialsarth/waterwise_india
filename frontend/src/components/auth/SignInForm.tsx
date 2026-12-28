"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";

import { Alert } from "@/components/ui/Alert";
import { Button } from "@/components/ui/Button";
import { PasswordField, TextField } from "@/components/ui/TextField";
import { useAuth } from "@/context/auth";
import { apiFetch } from "@/lib/api";
import { applyApiError } from "@/lib/form-errors";
import { safeNext } from "@/lib/safe-next";
import { signInSchema, type SignInValues } from "@/lib/schemas";

export function SignInForm() {
  const router = useRouter();
  const params = useSearchParams();
  const next = safeNext(params.get("next"));
  const { status, refresh } = useAuth();
  const [formError, setFormError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<SignInValues>({
    resolver: zodResolver(signInSchema),
    defaultValues: { username: "", password: "" },
  });

  useEffect(() => {
    if (status === "authed") router.replace(next);
  }, [status, next, router]);

  async function onSubmit(values: SignInValues) {
    setFormError(null);
    try {
      await apiFetch("/api/auth/login", { method: "POST", body: values });
      await refresh();
      router.replace(next);
    } catch (error) {
      applyApiError(error, setError, setFormError, ["username", "password"]);
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-5">
      {formError ? <Alert tone="error">{formError}</Alert> : null}
      <TextField
        id="username"
        label="Username"
        autoComplete="username"
        autoCapitalize="none"
        spellCheck={false}
        error={errors.username?.message}
        {...register("username")}
      />
      <PasswordField
        id="password"
        label="Password"
        autoComplete="current-password"
        error={errors.password?.message}
        {...register("password")}
      />
      <Button type="submit" fullWidth loading={isSubmitting}>
        Sign in
      </Button>
      <p className="text-sm text-muted">
        New here?{" "}
        <Link href="/sign-up" className="font-bold text-primary underline underline-offset-2">
          Create an account
        </Link>
      </p>
    </form>
  );
}
