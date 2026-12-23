import type { Metadata } from "next";
import { LoginForm } from "./login-form";

export const metadata: Metadata = { title: "Log in - Lockbox Hub" };

export default async function LoginPage({ searchParams }: PageProps<"/login">) {
  // Set by the app after a timeout, a reload or a reset. They only change a notice.
  const params = await searchParams;
  return <LoginForm notice={(["expired", "locked", "reset"] as const).find((name) => params[name] === "1")} />;
}
