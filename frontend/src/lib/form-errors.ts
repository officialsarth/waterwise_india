import type { FieldPath, FieldValues, UseFormSetError } from "react-hook-form";

import { ApiError } from "./api";

/** Puts backend field errors next to their inputs. Anything else becomes a form-level message. */
export function applyApiError<T extends FieldValues>(
  error: unknown,
  setError: UseFormSetError<T>,
  setFormError: (message: string) => void,
  fields: readonly FieldPath<T>[],
): void {
  if (!(error instanceof ApiError)) {
    setFormError("Something went wrong. Try again.");
    return;
  }
  let placed = false;
  for (const field of fields) {
    const message = error.fieldErrors[field];
    if (message) {
      setError(field, { type: "server", message });
      placed = true;
    }
  }
  if (!placed) setFormError(error.message);
}
