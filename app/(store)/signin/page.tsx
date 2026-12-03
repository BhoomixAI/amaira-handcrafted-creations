import type { Metadata } from "next";
import { Suspense } from "react";
import { SignInView } from "@/components/auth/signin-view";

export const metadata: Metadata = {
  title: "Welcome back · Amaira Handcraft Creation",
  description: "Sign in with your phone number to save addresses, wishlist and orders.",
};

export default function SignInPage() {
  return <Suspense fallback={null}><SignInView /></Suspense>;
}
