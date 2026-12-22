import { isLocale, locales } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { navPhoto } from "@/lib/site-content/nav-photo";
import { buildSearchIndex } from "@/lib/site-search-index";

/** Index of the site search, built once per language. The dialog loads it when it opens. */
export const dynamic = "force-static";
export const dynamicParams = false;

export function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

export async function GET(_request: Request, { params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) return new Response(null, { status: 404 });

  const dictionary = await getDictionary(locale);
  return Response.json(buildSearchIndex(locale, dictionary, { photoFor: navPhoto }), {
    headers: { "Cache-Control": "public, max-age=600, stale-while-revalidate=86400", "X-Robots-Tag": "noindex" },
  });
}
