import { DirectionPage } from "@/components/direction-page/direction-page";
import { ContentDetailPage } from "@/components/patterns/content-detail-page";
import { ListingPage } from "@/components/patterns/listing-page";
import type { Locale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { getCategoryTrail } from "@/lib/breadcrumbs";
import { getDirectionBlocks } from "@/lib/catalog";
import { isBrandOverview, requireRouteTarget } from "@/lib/content-route";
import { getBrandPageModel, getDirectionPageModel } from "@/lib/site-content/directions";
import type { DirectionPageModel } from "@/lib/site-content/direction-model";
import { hasDirectionContent } from "@/lib/site-content/load";
import { crumbLabels } from "@/components/patterns/crumb-labels";

/** Template D: the page of a clinical direction or of a brand. */
async function CardsPage({ page, locale }: { page: DirectionPageModel; locale: Locale }) {
  const dictionary = await getDictionary(locale);
  const texts = dictionary.directionPage;
  return (
    <DirectionPage
      page={page}
      locale={locale}
      crumbs={crumbLabels(dictionary)}
      productLabels={{ ...dictionary.productPage, breadcrumbs: dictionary.accessibility.breadcrumbs }}
      labels={{
        consult: texts.consult,
        listDirection: texts.listDirection,
        details: texts.details,
        overviewBadge: texts.overviewBadge,
        menuBadge: texts.menuBadge,
      }}
    />
  );
}

/** Renders whatever lives at a catalog path: a brand, a clinical direction or a content page without a template of its own. */
export async function RouteTargetPage({ locale, path }: { locale: string; path: string }) {
  const { locale: resolvedLocale, target } = requireRouteTarget(locale, path);
  if (target.type === "page") {
    const { page } = target;
    if (isBrandOverview(page)) return <CardsPage page={await getBrandPageModel(page, resolvedLocale)} locale={resolvedLocale} />;
    return <ContentDetailPage locale={resolvedLocale} page={page} />;
  }

  const { category } = target;
  // A restored former direction may have no text in content/directions/: it keeps the plain list.
  if (hasDirectionContent(category.group.id)) {
    return <CardsPage page={await getDirectionPageModel(category, resolvedLocale)} locale={resolvedLocale} />;
  }

  return (
    <ListingPage
      locale={resolvedLocale}
      title={category.group.label[resolvedLocale]}
      trail={getCategoryTrail(category, resolvedLocale)}
      blocks={getDirectionBlocks(category, resolvedLocale)}
    />
  );
}
