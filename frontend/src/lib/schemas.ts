import { z } from "zod";

import { limits } from "./limits";
import { passwordError, usernameError } from "./validation";

export const signUpSchema = z.object({
  username: z.string().superRefine((value, ctx) => {
    const message = usernameError(limits.username, value);
    if (message) ctx.addIssue({ code: z.ZodIssueCode.custom, message });
  }),
  password: z.string().superRefine((value, ctx) => {
    const message = passwordError(limits.password, value);
    if (message) ctx.addIssue({ code: z.ZodIssueCode.custom, message });
  }),
});

// Sign in does not repeat the sign up rules, so a rule change never locks out an old account.
export const signInSchema = z.object({
  username: z.string().min(1, "Enter your username."),
  password: z.string().min(1, "Enter your password."),
});

export type SignUpValues = z.infer<typeof signUpSchema>;
export type SignInValues = z.infer<typeof signInSchema>;
