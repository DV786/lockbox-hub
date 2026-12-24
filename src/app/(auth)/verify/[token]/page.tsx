import type { Metadata } from "next";
import { VerifyStatus } from "./verify-status";

export const metadata: Metadata = { title: "Verify email - Lockbox Hub" };

export default async function VerifyPage({ params }: PageProps<"/verify/[token]">) {
  const { token } = await params;
  return <VerifyStatus token={token} />;
}
