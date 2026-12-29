"use client";

import { useEffect, useRef, useState } from "react";
import { useLocale } from "@/components/i18n/LocaleProvider";

/**
 * Google's public test key: always passes and shows a "testing purposes only"
 * notice. Set NEXT_PUBLIC_RECAPTCHA_SITE_KEY to use the real one.
 */
const TEST_SITE_KEY = "6LeIxAcTAAAAAJcZVRqyHh71UMIEGNQ_MXjiZKhI";
const SITE_KEY = process.env.NEXT_PUBLIC_RECAPTCHA_SITE_KEY || TEST_SITE_KEY;

interface Grecaptcha {
  ready: (cb: () => void) => void;
  render: (
    el: HTMLElement,
    options: {
      sitekey: string;
      theme: "dark" | "light";
      size: "normal" | "compact";
      callback: (token: string) => void;
      "expired-callback": () => void;
      "error-callback": () => void;
    }
  ) => number;
}

declare global {
  interface Window {
    grecaptcha?: Grecaptcha;
  }
}

let scriptPromise: Promise<Grecaptcha> | null = null;

function loadRecaptcha(locale: string) {
  scriptPromise ??= new Promise<Grecaptcha>((resolve, reject) => {
    const script = document.createElement("script");
    script.src = `https://www.google.com/recaptcha/api.js?render=explicit&hl=${locale}`;
    script.async = true;
    script.onload = () => {
      const api = window.grecaptcha;
      if (api) api.ready(() => resolve(window.grecaptcha as Grecaptcha));
      else reject(new Error("reCAPTCHA unavailable"));
    };
    script.onerror = () => {
      script.remove();
      reject(new Error("reCAPTCHA failed to load"));
    };
    document.head.appendChild(script);
  }).catch((error) => {
    scriptPromise = null; // allow a retry next time the form opens
    throw error;
  });
  return scriptPromise;
}

/** reCAPTCHA v2 checkbox. Calls `onChange` with a token, or "" once it expires. */
export default function Recaptcha({ onChange }: { onChange: (token: string) => void }) {
  const { locale } = useLocale();
  const containerRef = useRef<HTMLDivElement>(null);
  const onChangeRef = useRef(onChange);
  onChangeRef.current = onChange;
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;
    let cancelled = false;
    // A widget can't be rendered twice into one element, so each run gets its own.
    const slot = document.createElement("div");
    container.appendChild(slot);

    loadRecaptcha(locale)
      .then((api) => {
        if (cancelled) return;
        api.render(slot, {
          sitekey: SITE_KEY,
          theme: "dark",
          size: container.clientWidth < 304 ? "compact" : "normal",
          callback: (token) => onChangeRef.current(token),
          "expired-callback": () => onChangeRef.current(""),
          "error-callback": () => onChangeRef.current(""),
        });
      })
      .catch(() => !cancelled && setFailed(true));

    return () => {
      cancelled = true;
      slot.remove();
    };
  }, [locale]);

  return (
    <div>
      <div ref={containerRef} className={failed ? "" : "min-h-[78px]"} />
      {failed && (
        <p role="alert" className="text-xs text-white/70">
          {locale === "ar"
            ? "تعذّر تحميل التحقق. تحقق من اتصالك ثم أعد فتح النموذج."
            : "Verification couldn't load. Check your connection and reopen the form."}
        </p>
      )}
    </div>
  );
}
