"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

import { Alert } from "@/components/ui/Alert";
import { Button } from "@/components/ui/Button";
import { PasswordField } from "@/components/ui/TextField";
import { useAuth } from "@/context/auth";
import { ApiError, apiFetch } from "@/lib/api";

export function DeleteAccount() {
  const router = useRouter();
  const { refresh } = useAuth();
  const [password, setPassword] = useState("");
  const [fieldError, setFieldError] = useState<string | undefined>();
  const [formError, setFormError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function submit(event: { preventDefault(): void }) {
    event.preventDefault();
    setFieldError(undefined);
    setFormError(null);
    if (password === "") {
      setFieldError("Enter your password to confirm.");
      return;
    }
    setBusy(true);
    try {
      await apiFetch("/api/auth/delete-account", { method: "POST", body: { password } });
      await refresh();
      router.push("/");
    } catch (error) {
      if (error instanceof ApiError && error.fieldErrors.password) {
        setFieldError(error.fieldErrors.password);
      } else {
        setFormError(error instanceof ApiError ? error.message : "Something went wrong. Try again.");
      }
      setBusy(false);
    }
  }

  return (
    <details className="rounded-lg border border-line bg-surface p-4">
      <summary className="cursor-pointer font-bold">Delete my account</summary>
      <form onSubmit={submit} noValidate className="mt-4 max-w-md space-y-4">
        <p>
          This permanently deletes your account and every sample and analysis you saved, including
          the public copies. It cannot be undone.
        </p>
        {formError ? <Alert tone="error">{formError}</Alert> : null}
        <PasswordField
          id="delete-password"
          label="Your password"
          autoComplete="current-password"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          error={fieldError}
        />
        <Button type="submit" variant="danger" loading={busy}>
          Delete my account and samples
        </Button>
      </form>
    </details>
  );
}
