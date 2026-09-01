
import Link from "next/link";

export function Footer() {
  return (
    <footer className="mt-16 bg-[#FAF8EA] border-t border-[#A0D5E5]/40">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">

        <div className="flex flex-col md:flex-row items-center justify-between gap-5">

          {/* Brand */}
          <Link href="/" className="group">
            <div className="flex items-center gap-3">

              <div className="w-10 h-10 rounded-xl bg-[#A0D5E5] flex items-center justify-center">
                <span className="text-lg">🏰</span>
              </div>

              <div>
                <h3 className="font-bold text-lg text-[#4A5963]">
                  Kids Toy Castle
                </h3>

                <p className="text-[10px] uppercase tracking-[0.2em] text-[#7DB8C9]">
                  Play • Learn • Grow
                </p>
              </div>

            </div>
          </Link>

          {/* Navigation */}
          <nav className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-sm">

            <Link
              href="/shop"
              className="text-[#5F6B73] hover:text-[#F7B3BC] transition-colors"
            >
              Shop
            </Link>

            <Link
              href="/about"
              className="text-[#5F6B73] hover:text-[#F7B3BC] transition-colors"
            >
              About
            </Link>

            <Link
              href="/contact"
              className="text-[#5F6B73] hover:text-[#F7B3BC] transition-colors"
            >
              Contact
            </Link>

            <Link
              href="/faq"
              className="text-[#5F6B73] hover:text-[#F7B3BC] transition-colors"
            >
              FAQ
            </Link>

            <Link
              href="/privacy"
              className="text-[#5F6B73] hover:text-[#F7B3BC] transition-colors"
            >
              Privacy
            </Link>

          </nav>
        </div>

        {/* Copyright */}
        <div className="mt-6 pt-5 border-t border-[#A0D5E5]/30 text-center">
          <p className="text-xs text-[#7A858C]">
            © {new Date().getFullYear()} Kids Toy Castle. All rights reserved.
          </p>
        </div>

      </div>
    </footer>
  );
}
