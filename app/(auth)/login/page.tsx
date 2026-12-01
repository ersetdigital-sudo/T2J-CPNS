import type { Metadata } from "next";
import { AuthForm } from "../auth-form";
import { loginAction } from "../../auth/actions";

export const metadata: Metadata = { title: "Masuk" };

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>;
}) {
  const { next } = await searchParams;

  return <AuthForm action={loginAction} mode="login" next={next} />;
}