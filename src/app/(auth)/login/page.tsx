import type { Metadata } from "next";
import { LoginForm } from "./login-form";

export const metadata: Metadata = { title: "Log in - Lockbox Hub" };

export default async function LoginPage({ searchParams }: PageProps<"/login">) {
  // Set by the app after a timeout or a reload. They only change a notice.
  const { expired, locked } = await searchParams;
  return <LoginForm notice={expired === "1" ? "expired" : locked === "1" ? "locked" : undefined} />;
}
