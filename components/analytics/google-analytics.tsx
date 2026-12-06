"use client"

import { useEffect, useRef } from "react"
import { usePathname } from "next/navigation"
import Script from "next/script"

const GA_MEASUREMENT_ID = process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID

declare global {
  interface Window {
    gtag: (...args: unknown[]) => void
    dataLayer: unknown[]
  }
}

export function GoogleAnalytics() {
  const pathname = usePathname()
  // Last pathname already reported. null until the pathname effect first runs:
  // that run only records the landing path, because gtag("config",...) in the
  // init effect already sent its page_view.
  const lastTrackedPathname = useRef<string | null>(null)

  // Gate everything on production + measurement ID present.
  // Dev/staging traffic must never reach GA — it inflates metrics and
  // corrupts audience data.
  const isEnabled =
    process.env.NODE_ENV === "production" && Boolean(GA_MEASUREMENT_ID)

  useEffect(() => {
    if (!isEnabled) return

    window.dataLayer = window.dataLayer || []
    // gtag.js only treats a dataLayer entry as an API command when the pushed
    // value is an `arguments` object. Pushing a plain array — which rest
    // params produce — makes gtag.js silently ignore every js/consent/config/
    // event command, so no measurement initialises and no hits are ever sent.
    window.gtag = function gtag() {
      // eslint-disable-next-line prefer-rest-params
      window.dataLayer.push(arguments)
    }

    window.gtag("js", new Date())

    // Consent must be declared BEFORE config so GA honours it from the very
    // first hit. Sending config first would fire an unconsented page_view.
    window.gtag("consent", "default", {
      analytics_storage: "denied",
      ad_storage: "denied",
      ad_user_data: "denied",
      ad_personalization: "denied",
      wait_for_update: 500,
    })

    window.gtag("config", GA_MEASUREMENT_ID!, {
      page_title: document.title,
      page_location: window.location.href,
    })
  }, [isEnabled])

  useEffect(() => {
    if (!isEnabled) return

    // Both effects run in the same commit on mount, so a "mount done" boolean
    // set by the init effect is already true here and never guards anything.
    // Comparing against the last tracked path is order-independent.
    if (lastTrackedPathname.current === null) {
      lastTrackedPathname.current = pathname
      return
    }
    if (lastTrackedPathname.current === pathname) return
    lastTrackedPathname.current = pathname

    window.gtag("event", "page_view", {
      page_location: window.location.href,
      page_title: document.title,
    })
  }, [pathname, isEnabled])

  if (!isEnabled) return null

  return (
    // gtag.js is 190 KiB and competed with hydration for the main thread.
    // The stub above queues js/consent/config in dataLayer, so loading the
    // library after window.load loses nothing but the visitors who bounce
    // before the page finishes loading (accepted trade-off, 2026-09-22).
    <Script
      strategy="lazyOnload"
      src={`https://www.googletagmanager.com/gtag/js?id=${GA_MEASUREMENT_ID}`}
    />
  )
}

// Analytics event tracking functions
export const trackEvent = (action: string, category: string, label?: string, value?: number) => {
  if (typeof window !== "undefined" && GA_MEASUREMENT_ID && window.gtag) {
    window.gtag("event", action, {
      event_category: category,
      event_label: label,
      value: value,
    })
  }
}

export const trackPageView = (url: string, title: string) => {
  if (typeof window !== "undefined" && GA_MEASUREMENT_ID && window.gtag) {
    window.gtag("config", GA_MEASUREMENT_ID, {
      page_title: title,
      page_location: url,
    })
  }
}

export const trackConversion = (conversionId: string, value?: number, currency?: string) => {
  if (typeof window !== "undefined" && GA_MEASUREMENT_ID && window.gtag) {
    window.gtag("event", "conversion", {
      send_to: conversionId,
      value: value,
      currency: currency || "EUR",
    })
  }
}
