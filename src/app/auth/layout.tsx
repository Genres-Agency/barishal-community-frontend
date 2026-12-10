import type { Metadata } from "next";

// Sign-in is admin-only; keep it out of search results.
export const metadata: Metadata = {
  title: "সাইন ইন",
  robots: { index: false, follow: false },
};

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return children;
}
