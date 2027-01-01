import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";

import NotFoundPage from "../not-found";
import { defaultLocale, isLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";

/**
 * Every address that no other route answers: 404. The catalog routes list their pages with
 * `dynamicParams = false`, so an unknown slug falls through to this route, and a hidden page is never rendered.
 */
type Props = { params: Promise<{ locale: string; rest: string[] }> };

/** No address is known in advance. The list must exist: it makes the route prerendered (on the first visit). */
export function generateStaticParams() {
  return [];
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const { notFound: texts } = await getDictionary(isLocale(locale) ? locale : defaultLocale);
  // `alternates: null` drops the hreflang links that the layout gives to every page.
  return { title: texts.title, robots: { index: false }, alternates: null };
}

/** Sets the status of the response to 404. */
function NotFoundStatus(): never {
  notFound();
}

/**
 * `notFound()` in the page itself would answer with an empty `<html id="__next_error__">` that only JavaScript
 * fills. Inside Suspense a prerender keeps everything around it, so the server sends the whole 404 page in its
 * language. In the browser the same error then shows `not-found.tsx`, which is the same content.
 */
export default function UnknownAddressPage() {
  return (
    <>
      <NotFoundPage />
      <Suspense fallback={null}>
        <NotFoundStatus />
      </Suspense>
    </>
  );
}
