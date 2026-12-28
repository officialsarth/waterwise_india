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
import { limits } from "@/lib/limits";
import { safeNext } from "@/lib/safe-next";
import { signUpSchema, type SignUpValues } from "@/lib/schemas";

export function SignUpForm() {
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
  } = useForm<SignUpValues>({
    resolver: zodResolver(signUpSchema),
    defaultValues: { username: "", password: "" },
  });

  useEffect(() => {
    if (status === "authed") router.replace(next);
  }, [status, next, router]);

  async function onSubmit(values: SignUpValues) {
    setFormError(null);
    try {
      await apiFetch("/api/auth/signup", { method: "POST", body: values });
      await refresh();
      router.replace(next);
    } catch (error) {
      applyApiError(error, setError, setFormError, ["username", "password"]);
    }
  }

  const { min_length: minUser, max_length: maxUser } = limits.username;

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-5">
      <Alert tone="info" title="Saved samples are public">
        Your username is shown next to every sample you save, together with its state and
        district. Pick a username that does not identify you or your household.
      </Alert>
      {formError ? <Alert tone="error">{formError}</Alert> : null}
      <TextField
        id="username"
        label="Username"
        hint={`${minUser} to ${maxUser} characters. Letters, numbers and underscores. Not case sensitive.`}
        autoComplete="username"
        autoCapitalize="none"
        spellCheck={false}
        error={errors.username?.message}
        {...register("username")}
      />
      <PasswordField
        id="password"
        label="Password"
        hint={`At least ${limits.password.min_length} characters. No email is stored, so a forgotten password cannot be reset. Keep it somewhere safe.`}
        autoComplete="new-password"
        error={errors.password?.message}
        {...register("password")}
      />
      <Button type="submit" fullWidth loading={isSubmitting}>
        Create account
      </Button>
      <p className="text-sm text-muted">
        By creating an account you accept the{" "}
        <Link href="/terms" className="font-bold text-primary underline underline-offset-2">
          terms and conditions
        </Link>{" "}
        and the{" "}
        <Link href="/privacy" className="font-bold text-primary underline underline-offset-2">
          privacy policy
        </Link>
        .
      </p>
      <p className="text-sm text-muted">
        Already have an account?{" "}
        <Link href="/sign-in" className="font-bold text-primary underline underline-offset-2">
          Sign in
        </Link>
      </p>
    </form>
  );
}
