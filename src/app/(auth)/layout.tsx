import { Icon } from "@/components/icon";

// Sign up, log in and reset pages (docs/V1/UI_DESIGN.md 3.3). Always the default dark theme.
export default function AuthLayout({ children }: LayoutProps<"/">) {
  return (
    <main className="flex flex-1 items-center justify-center p-4">
      <div className="flex w-full max-w-[400px] flex-col gap-6 rounded-xl border border-border bg-surface p-6">
        <p className="flex items-center justify-center gap-2 font-semibold">
          <Icon name="lock" />
          Lockbox Hub
        </p>
        {children}
      </div>
    </main>
  );
}
