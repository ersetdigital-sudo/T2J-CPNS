import type { Metadata } from "next";
import { AuthForm } from "../auth-form";
import { resetAction } from "../../auth/actions";
import { requireUser } from "@/lib/auth";

export const metadata: Metadata = { title: "Reset Password" };

export default async function ResetPasswordPage() {
  // Requires the recovery session created by /auth/callback
  await requireUser("/reset-password");

  return <AuthForm action={resetAction} mode="reset" />;
}