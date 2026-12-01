import type { Metadata } from "next";
import { AuthForm } from "../auth-form";
import { forgotAction } from "../../auth/actions";

export const metadata: Metadata = { title: "Lupa Password" };

export default function ForgotPasswordPage() {
  return <AuthForm action={forgotAction} mode="forgot" />;
}