import type { Metadata } from "next";
import { LoginForm } from "./login-form";

export const metadata: Metadata = { title: "Log in - Lockbox Hub" };

export default async function LoginPage({ searchParams }: PageProps<"/login">) {
  // Set by the session watcher after a timeout. It only changes a notice.
  return <LoginForm expired={(await searchParams).expired === "1"} />;
}
