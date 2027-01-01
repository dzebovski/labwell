import { notFound } from "next/navigation";

import { DirectionPage } from "@/components/direction-page/direction-page";
import { ListingPage } from "@/components/patterns/listing-page";
import { getCategoryTrail } from "@/lib/breadcrumbs";
import { getDirectionBlocks, getRouteParams } from "@/lib/catalog";
import { requireRouteTarget, routeMetadata } from "@/lib/content-route";
import { getDirectionPageModel } from "@/lib/site-content/directions";
import { hasDirectionContent } from "@/lib/site-content/load";

/** A clinical direction (/clinical-directions/immunoassay). */
type Props = { params: Promise<{ locale: string; directionSlug: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return getRouteParams("/clinical-directions", ["directionSlug"]);
}

export async function generateMetadata({ params }: Props) {
  const { locale, directionSlug } = await params;
  return routeMetadata(locale, `/clinical-directions/${directionSlug}`);
}

export default async function ClinicalDirectionPage({ params }: Props) {
  const { locale: localeSegment, directionSlug } = await params;
  const { locale, target } = requireRouteTarget(localeSegment, `/clinical-directions/${directionSlug}`);
  if (target.type !== "category") notFound();

  const { category } = target;
  if (hasDirectionContent(category.group.id)) {
    return <DirectionPage page={await getDirectionPageModel(category, locale)} locale={locale} />;
  }
  // A restored former direction may have no text in content/directions/: it keeps the plain list.
  return (
    <ListingPage
      locale={locale}
      title={category.group.label[locale]}
      trail={getCategoryTrail(category, locale)}
      blocks={getDirectionBlocks(category, locale)}
    />
  );
}
