import type { Metadata } from "next";
import { AuthForm } from "../auth-form";
import { registerAction } from "../../auth/actions";

export const metadata: Metadata = { title: "Daftar" };

export default function RegisterPage() {
  return <AuthForm action={registerAction} mode="register" />;
}