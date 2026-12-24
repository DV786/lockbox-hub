// Sign up, log in and reset pages (docs/V1/UI_DESIGN.md 3.3). Always the default dark theme.
export default function AuthLayout({ children }: LayoutProps<"/">) {
  return (
    <main className="flex flex-1 items-center justify-center p-4">
      <div className="flex w-full max-w-[400px] flex-col gap-6 rounded-xl border border-border bg-surface p-6">
        <p className="flex items-center justify-center gap-2 font-semibold">
          <svg aria-hidden="true" viewBox="0 0 24 24" className="size-5 fill-none stroke-current stroke-2">
            <rect x="4" y="11" width="16" height="10" rx="2" />
            <path d="M8 11V7a4 4 0 0 1 8 0v4" />
          </svg>
          Lockbox Hub
        </p>
        {children}
      </div>
    </main>
  );
}
