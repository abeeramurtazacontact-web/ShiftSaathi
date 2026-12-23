"use client";

export default function GlobalError({ reset }: { reset: () => void }) {
  return (
    <html lang="en">
      <body className="flex min-h-screen flex-col items-center justify-center bg-[#F7F9FA] px-6 text-center text-[#151A22] font-sans">
        <h1 className="text-3xl font-bold tracking-tight">ShiftSaathi hit an unexpected issue</h1>
        <p className="mt-2 max-w-md text-sm text-[#5B6472]">
          Please try refreshing the page. No personal data was sent.
        </p>
        <button
          type="button"
          onClick={reset}
          className="mt-6 rounded-xl bg-[#11C96D] px-5 py-2.5 text-sm font-semibold text-[#151A22]"
        >
          Reload page
        </button>
      </body>
    </html>
  );
}
