import Link from "next/link";
import { Home, Search } from "lucide-react";

export default function NotFound() {
  return (
    <div className="container flex min-h-[60vh] flex-col items-start justify-center gap-5 py-16">
      <div className="board px-6 py-5">
        <p className="lettering tabular text-6xl text-marigold">৪০৪</p>
      </div>
      <h1 className="lettering-semi text-3xl text-ink">পেজটি খুঁজে পাওয়া যায়নি</h1>
      <p className="max-w-md text-ink-soft">
        লিংকটি ভুল হতে পারে, অথবা পেজটি সরিয়ে নেওয়া হয়েছে। হোম পেজ থেকে আবার খুঁজে দেখুন।
      </p>
      <div className="flex flex-wrap gap-2">
        <Link href="/" className="btn-primary">
          <Home className="h-4 w-4" aria-hidden /> হোম পেজ
        </Link>
        <Link href="/search" className="btn-quiet">
          <Search className="h-4 w-4" aria-hidden /> খুঁজুন
        </Link>
      </div>
    </div>
  );
}
