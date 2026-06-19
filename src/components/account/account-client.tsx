"use client";

import Link from "next/link";
import { Heart } from "lucide-react";
import { Button } from "@/components/ui/button";

export function AccountClient() {
  const isAuthenticated = false;

  if (!isAuthenticated) {
    return (
      <div className="container mx-auto px-4 py-24">
        <div className="mx-auto max-w-2xl rounded-[2rem] border border-navy/10 bg-white p-10 shadow-card">
          <div className="text-center">
            <div className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-full bg-gold/10 text-gold">
              <Heart className="h-10 w-10" />
            </div>
            <h1 className="text-3xl font-serif font-bold text-navy">Account access is unavailable</h1>
            <p className="mx-auto mt-4 max-w-xl text-sm text-muted">
              Your account details are hidden until you sign in or register. This prevents unauthorized access to profile, order and wishlist information.
            </p>
            <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
              <Link
                href="/"
                className="inline-flex items-center justify-center rounded-full bg-gold px-6 py-3 text-sm font-semibold text-navy hover:bg-gold/90 transition"
              >
                Continue shopping
              </Link>
              <Button variant="outline" href="/contact">
                Contact support
              </Button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-24">
      <div className="mx-auto max-w-4xl rounded-[2rem] border border-navy/10 bg-white p-10 shadow-card">
        <h1 className="text-3xl font-serif font-bold text-navy mb-6">Welcome to your account</h1>
        <p className="text-sm text-muted">Your profile dashboard will appear here once authentication is connected.</p>
      </div>
    </div>
  );
}
