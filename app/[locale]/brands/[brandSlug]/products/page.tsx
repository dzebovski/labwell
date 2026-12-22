import { notFound, redirect } from "next/navigation";

import { isLocale } from "@/i18n/config";
import { getBrandPage } from "@/lib/catalog";
import { withLocale } from "@/lib/locale-routing";

/**
 * ПРИХОВАНО: видалити після затвердження сайту. The listing is retired: `next.config.ts` redirects this
 * address before the route is reached, and the brand page lists the products.
 */
export default async function BrandProductsPage({ params }: { params: Promise<{ locale: string; brandSlug: string }> }) {
  const { locale, brandSlug } = await params;
  const brand = getBrandPage(brandSlug);
  if (!isLocale(locale) || !brand) notFound();
  redirect(withLocale(locale, brand.path));
}
