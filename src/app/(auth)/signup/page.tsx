import type { Metadata } from "next";
import { SignupForm } from "./signup-form";

export const metadata: Metadata = { title: "Create your account - Lockbox Hub" };

// A Server Component: only the form, which does the crypto, ships as client code.
export default function SignupPage() {
  return <SignupForm />;
}
