"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { api, errorMessage } from "@/lib/api";
import type { PublicUser } from "@/lib/types";
import { useAuth } from "@/components/providers/auth";
import { useCart } from "@/components/providers/cart";
import { useToast } from "@/components/providers/toast";
import { useWishlist } from "@/components/providers/wishlist";
import { CloudLayer, CornerAccents, PetalField } from "@/components/home/store-illustrations";
import { CrafterMascotArt } from "@/components/home/store-illustrations";
import styles from "./auth.module.css";

type Step = "phone" | "code";

export function SignInView() {
  const router = useRouter();
  const params = useSearchParams();
  const { user, refresh } = useAuth();
  const { items, refresh: refreshWishlist } = useWishlist();
  const { refresh: refreshCart } = useCart();
  const { toast } = useToast();
  const [step, setStep] = useState<Step>("phone");
  const [phone, setPhone] = useState("");
  const [code, setCode] = useState<string[]>(["", "", "", "", "", ""]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const otpRefs = useRef<Array<HTMLInputElement | null>>([]);
  const nextParam = params.get("next");
  const redirectTo = nextParam && nextParam.startsWith("/") && !nextParam.startsWith("//") ? nextParam : "/account";

  async function sendCode(event?: React.FormEvent) {
    event?.preventDefault();
    const digits = phone.replace(/\D/g, "").slice(-10);
    if (digits.length !== 10) {
      setError("Enter a valid 10-digit mobile number.");
      return;
    }
    setPhone(digits);
    setBusy(true);
    setError(null);
    try {
      await api.post("/api/auth/otp/send", { phone: digits });
      setStep("code");
      setCode(["", "", "", "", "", ""]);
      toast("Code sent. Check your SMS.");
      window.setTimeout(() => otpRefs.current[0]?.focus(), 80);
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  }

  function updateCode(index: number, rawValue: string) {
    const digits = rawValue.replace(/\D/g, "");
    const next = [...code];
    if (digits.length > 1) {
      digits.slice(0, 6).split("").forEach((digit, offset) => { next[offset] = digit; });
      setCode(next);
      otpRefs.current[Math.min(digits.length, 5)]?.focus();
      return;
    }
    next[index] = digits.slice(-1);
    setCode(next);
    if (digits && index < 5) otpRefs.current[index + 1]?.focus();
  }

  function pasteCode(event: React.ClipboardEvent<HTMLInputElement>) {
    const digits = event.clipboardData.getData("text").replace(/\D/g, "").slice(0, 6);
    if (!digits) return;
    event.preventDefault();
    setCode(Array.from({ length: 6 }, (_, index) => digits[index] ?? ""));
    otpRefs.current[Math.min(digits.length, 5)]?.focus();
  }

  async function verify(event: React.FormEvent) {
    event.preventDefault();
    if (code.some((digit) => !digit)) {
      setError("Enter all six digits from your one-time code.");
      return;
    }
    setBusy(true);
    setError(null);
    try {
      await api.post<{ user: PublicUser }>("/api/auth/otp/verify", {
        phone: phone.replace(/\D/g, ""),
        code: code.join(""),
        wishlistProductIds: items.map((item) => item.productId),
      });
      await refresh();
      await Promise.all([refreshCart(), refreshWishlist()]);
      toast("Signed in. Welcome back to Amaira ♡");
      router.replace(redirectTo);
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className={styles.page}>
      <div className={styles.sky}>
        <div className={styles.atmosphere} aria-hidden="true"><CloudLayer /><PetalField /><CornerAccents /></div>
        <WideVines />
        <div className={styles.content}>
          <header className={styles.hero}>
            <span className={styles.heroMark} aria-hidden="true">✿</span>
            <h1>Welcome back to <em>Amaira</em></h1>
            <p>~ Sign in to keep your saved keepsakes, addresses &amp; orders in one cozy place ~</p>
          </header>

          {user ? <section className={styles.signedIn}><span className={styles.signedMascot}><CrafterMascotArt /></span><h2>You&apos;re already signed in</h2><p>{user.name ?? user.phone ?? user.email ?? "Welcome back"} · your cart and wishlist are saved to this account.</p><div><Link href="/account" className={styles.primary}>Go to my account →</Link><Link href="/shop" className={styles.secondary}>Continue shopping</Link></div></section> : (
            <div className={styles.layout}>
              <section className={styles.otpCard}>
                <span className={styles.step}>STEP {step === "phone" ? "1" : "2"} OF 2</span>
                <h2>{step === "phone" ? "Sign in or create an account" : "A little code, then you’re in"}</h2>
                <p className={styles.lead}>Save addresses, keep your wishlist on every device and follow your orders. Accounts are optional: guest checkout always works.</p>

                {step === "phone" ? <form className={styles.form} onSubmit={(event) => void sendCode(event)}>
                  <label className={styles.fieldLabel} htmlFor="signin-phone">Phone number <span>*</span></label>
                  <div className={styles.phoneInput}><span className={styles.prefix}>+91</span><input id="signin-phone" type="tel" inputMode="numeric" autoComplete="tel-national" maxLength={10} pattern="[0-9]{10}" placeholder="10-digit mobile number" value={phone} onChange={(event) => setPhone(event.target.value.replace(/\D/g, "").slice(0, 10))} required /></div>
                  <small className={styles.hint}>We&apos;ll send a six-digit one-time code.</small>
                  {error && <p className={styles.error} role="alert">{error}</p>}
                  <button className={styles.primary} type="submit" disabled={busy}>{busy ? "Sending code…" : "Send code →"}</button>
                  {process.env.NODE_ENV !== "production" && <p className={styles.devHint}>Local development: the SMS provider prints the code in the server console.</p>}
                </form> : <form className={styles.form} onSubmit={(event) => void verify(event)}>
                  <div className={styles.phoneNotice}><span>We sent a code to <strong>+91 ••••••{phone.slice(-4)}</strong>. It expires in 5 minutes.</span><button type="button" onClick={() => { setStep("phone"); setCode(["", "", "", "", "", ""]); setError(null); }}>Change number</button></div>
                  <label className={styles.fieldLabel} htmlFor="otp-0">Your six-digit code</label>
                  <div className={styles.otpBoxes} role="group" aria-label="Six-digit one-time code">
                    {Array.from({ length: 6 }, (_, index) => <input key={index} ref={(node) => { otpRefs.current[index] = node; }} id={`otp-${index}`} type="text" inputMode="numeric" autoComplete={index === 0 ? "one-time-code" : "off"} aria-label={`Code digit ${index + 1}`} maxLength={6} value={code[index] ?? ""} onChange={(event) => updateCode(index, event.target.value)} onPaste={pasteCode} onKeyDown={(event) => { if (event.key === "Backspace" && !code[index] && index > 0) otpRefs.current[index - 1]?.focus(); if (event.key === "ArrowLeft" && index > 0) otpRefs.current[index - 1]?.focus(); if (event.key === "ArrowRight" && index < 5) otpRefs.current[index + 1]?.focus(); }} />)}
                  </div>
                  {error && <p className={styles.error} role="alert">{error}</p>}
                  <button className={styles.primary} type="submit" disabled={busy || code.some((digit) => !digit)}>{busy ? "Verifying…" : "Verify & Sign In ✨"}</button>
                  <button className={styles.resend} type="button" disabled={busy} onClick={() => void sendCode()}>Resend code</button>
                  {process.env.NODE_ENV !== "production" && <p className={styles.devHint}>Local development: the SMS provider prints the code in the server console.</p>}
                </form>}
              </section>

              <aside className={styles.passCard}>
                <div className={styles.ticket}>
                  <span className={styles.waxSeal} aria-hidden="true">♡</span>
                  <span className={styles.passEyebrow}>AMAIRA STUDIO PASS</span>
                  <div className={styles.passFlower}><CrafterMascotArt /></div>
                  <h2>A little more magic, wherever you go</h2>
                  <ul><li><span>🌸</span><div><strong>Sync Wishlist Across Devices</strong><small>Your favorite handmade finds, ready on every screen.</small></div></li><li><span>🛵</span><div><strong>1-Tap Delhi Porter Addresses</strong><small>Keep delivery details close for a quicker checkout.</small></div></li><li><span>🎀</span><div><strong>Live Order &amp; Gift Note History</strong><small>Follow each parcel and its thoughtful little notes.</small></div></li></ul>
                  <Link href="/shop" className={styles.guest}>Continue as guest →</Link>
                  <small className={styles.optional}>Guest checkout always works. Sign in is optional.</small>
                </div>
              </aside>
            </div>
          )}
        </div>
      </div>
    </main>
  );
}

function WideVines() {
  return <>
    <svg className={`${styles.wideVine} ${styles.vineLeft}`} viewBox="0 0 180 420" aria-hidden="true"><path d="M12 0c48 70 8 124 66 185s-10 128 76 245" fill="none" stroke="#879b74" strokeWidth="4"/><g fill="#9db48b"><ellipse cx="39" cy="70" rx="19" ry="8" transform="rotate(-30 39 70)"/><ellipse cx="62" cy="143" rx="20" ry="8" transform="rotate(35 62 143)"/><ellipse cx="80" cy="236" rx="20" ry="8" transform="rotate(-35 80 236)"/><ellipse cx="106" cy="332" rx="20" ry="8" transform="rotate(32 106 332)"/></g><g fill="#f2b4c6"><circle cx="112" cy="54" r="11"/><circle cx="126" cy="60" r="10"/><circle cx="118" cy="72" r="10"/><circle cx="49" cy="270" r="11"/><circle cx="64" cy="275" r="10"/><circle cx="56" cy="286" r="10"/></g><g fill="#ffe3a1"><circle cx="119" cy="62" r="4"/><circle cx="56" cy="278" r="4"/></g></svg>
    <svg className={`${styles.wideVine} ${styles.vineRight}`} viewBox="0 0 180 420" aria-hidden="true"><path d="M168 0c-48 70-8 124-66 185s10 128-76 245" fill="none" stroke="#879b74" strokeWidth="4"/><g fill="#9db48b"><ellipse cx="141" cy="70" rx="19" ry="8" transform="rotate(30 141 70)"/><ellipse cx="118" cy="143" rx="20" ry="8" transform="rotate(-35 118 143)"/><ellipse cx="100" cy="236" rx="20" ry="8" transform="rotate(35 100 236)"/><ellipse cx="74" cy="332" rx="20" ry="8" transform="rotate(-32 74 332)"/></g><g fill="#f2b4c6"><circle cx="68" cy="54" r="11"/><circle cx="54" cy="60" r="10"/><circle cx="62" cy="72" r="10"/><circle cx="130" cy="270" r="11"/><circle cx="115" cy="275" r="10"/><circle cx="123" cy="286" r="10"/></g><g fill="#ffe3a1"><circle cx="61" cy="62" r="4"/><circle cx="123" cy="278" r="4"/></g></svg>
    <span className={`${styles.wideCharm} ${styles.charmLeft}`} aria-hidden="true">💌 Sync your wishlist</span><span className={`${styles.wideCharm} ${styles.charmRight}`} aria-hidden="true">🎀 Express Delhi checkout</span>
  </>;
}
