import { redirect } from "next/navigation";

import { isLocale } from "@/i18n/config";
import { withLocale } from "@/lib/locale-routing";

/**
 * ПРИХОВАНО: видалити після затвердження сайту. The sections of the product catalog are retired: `next.config.ts`
 * redirects this address before the route is reached, and the clinical directions list the products.
 */
export default async function CatalogSectionPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  redirect(withLocale(isLocale(locale) ? locale : "uk", "/clinical-directions"));
}
