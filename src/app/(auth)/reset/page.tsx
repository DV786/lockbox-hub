import type { Metadata } from "next";
import { ResetRequestForm } from "./reset-request-form";

export const metadata: Metadata = { title: "Forgot master password - Lockbox Hub" };

export default function ResetPage() {
  return <ResetRequestForm />;
}
