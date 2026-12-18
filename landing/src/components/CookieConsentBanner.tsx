/**
 * Cookie consent prompt. On every page except /privacy it is a centered modal
 * that asks for a choice before the visitor continues: the former thin bottom
 * bar was easy to ignore, and an ignored bar means no analytics.
 *
 * Deliberate limits, so that the consent stays valid under GDPR/ePrivacy:
 * - Accept and Reject sit side by side, same size, both one click.
 * - Escape or a click outside never counts as consent (on a first visit they do
 *   nothing; once a decision is stored they just close the prompt).
 * - /privacy stays readable: there the prompt docks at the bottom, unblocking.
 */
import { useEffect, useRef, useState } from "react";
import * as DialogPrimitive from "@radix-ui/react-dialog";
import { Link, useLocation } from "wouter";
import { useLang } from "@/contexts/LangContext";
import { t, tx } from "@/lib/content";
import { trackEvent } from "@/lib/analytics";
import {
  getStoredConsent,
  setStoredConsent,
  updateGaConsent,
  REOPEN_CONSENT_BANNER_EVENT,
  type ConsentValue,
} from "@/lib/cookieConsent";

const buttonClass =
  "min-h-[52px] flex-1 px-6 py-3 text-base font-semibold transition-all duration-200 hover:scale-[1.02] active:scale-[0.98] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 motion-reduce:transform-none";

export default function CookieConsentBanner() {
  const { lang } = useLang();
  const [location] = useLocation();
  const [visible, setVisible] = useState(() => getStoredConsent() === null);
  const cardRef = useRef<HTMLDivElement>(null);
  const docked = location.replace(/\/$/, "") === "/privacy";

  useEffect(() => {
    const handleReopen = () => setVisible(true);
    window.addEventListener(REOPEN_CONSENT_BANNER_EVENT, handleReopen);
    return () =>
      window.removeEventListener(REOPEN_CONSENT_BANNER_EVENT, handleReopen);
  }, []);

  function decide(value: ConsentValue) {
    setStoredConsent(value);
    updateGaConsent(value);
    trackEvent(
      lang,
      value === "granted" ? "cookie_consent_accept" : "cookie_consent_reject"
    );
    setVisible(false);
  }

  return (
    <DialogPrimitive.Root
      // Remount when switching between blocking and docked, so Radix applies
      // or releases its scroll lock and focus trap cleanly.
      key={docked ? "docked" : "modal"}
      open={visible}
      modal={!docked}
      onOpenChange={open => {
        if (!open && getStoredConsent() !== null) setVisible(false);
      }}
    >
      <DialogPrimitive.Portal>
        {!docked && (
          <DialogPrimitive.Overlay className="fixed inset-0 z-[110] bg-black/75 backdrop-blur-sm" />
        )}
        <DialogPrimitive.Content
          ref={cardRef}
          // Focus the card itself, so neither answer is preselected for
          // keyboard users.
          onOpenAutoFocus={e => {
            e.preventDefault();
            if (!docked) cardRef.current?.focus();
          }}
          onInteractOutside={e => {
            if (docked) e.preventDefault();
          }}
          className={`fixed left-1/2 z-[110] max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] max-w-[560px] -translate-x-1/2 overflow-y-auto border p-6 shadow-2xl outline-none sm:p-10 ${
            docked ? "bottom-4" : "top-1/2 -translate-y-1/2"
          }`}
          style={{
            background: "var(--card)",
            borderColor: "oklch(0.78 0.12 85 / 0.5)",
            borderRadius: "2px",
          }}
        >
          <DialogPrimitive.Title
            className="mb-4 text-2xl font-bold text-foreground sm:text-3xl"
            style={{ fontFamily: "'Playfair Display', serif" }}
          >
            {tx(t.cookieConsent.headline, lang)}
          </DialogPrimitive.Title>
          <DialogPrimitive.Description
            className="mb-8 text-base leading-relaxed text-[oklch(0.78_0.02_75)]"
            style={{ fontFamily: "'DM Sans', sans-serif", fontWeight: 300 }}
          >
            {tx(t.cookieConsent.message, lang)}
          </DialogPrimitive.Description>
          <div
            className="flex flex-col gap-3 sm:flex-row"
            style={{ fontFamily: "'DM Sans', sans-serif" }}
          >
            <button
              type="button"
              onClick={() => decide("granted")}
              className={buttonClass}
              style={{
                background: "var(--gold)",
                color: "oklch(0.12 0.015 60)",
                border: "1px solid var(--gold)",
                borderRadius: "2px",
                outlineColor: "var(--gold)",
              }}
            >
              {tx(t.cookieConsent.accept, lang)}
            </button>
            <button
              type="button"
              onClick={() => decide("denied")}
              className={buttonClass}
              style={{
                background: "transparent",
                color: "oklch(0.93 0.02 80)",
                border: "1px solid oklch(0.93 0.02 80 / 0.5)",
                borderRadius: "2px",
                outlineColor: "var(--gold)",
              }}
            >
              {tx(t.cookieConsent.reject, lang)}
            </button>
          </div>
          {!docked && (
            <p
              className="mt-5 text-center text-sm"
              style={{ fontFamily: "'DM Sans', sans-serif" }}
            >
              <Link
                href="/privacy"
                className="text-muted-foreground underline underline-offset-2 transition-colors duration-150 hover:text-gold"
              >
                {tx(t.cookieConsent.policyLinkLabel, lang)}
              </Link>
            </p>
          )}
        </DialogPrimitive.Content>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  );
}
