import type { Metadata } from "next";
import Link from "next/link";
import { buttonClass } from "@/components/button";
import { isLiveResetToken } from "@/lib/auth/password-reset";
import { ResetForm } from "./reset-form";

export const metadata: Metadata = { title: "Reset master password - Lockbox Hub" };

// Checked here, so nobody types a new password for a dead link. Looking does not use the link up.
export default async function ResetTokenPage({ params }: PageProps<"/reset/[token]">) {
  const { token } = await params;

  if (await isLiveResetToken(token)) return <ResetForm token={token} />;
  return (
    <>
      <h1 className="text-center text-[32px] leading-tight font-semibold">Reset master password</h1>
      {/* Copy: docs/V1/UI_DESIGN.md 4.5. */}
      <p className="text-center">This reset link is no longer valid. Request a new one.</p>
      <Link href="/reset" className={buttonClass()}>
        Request a new link
      </Link>
    </>
  );
}
