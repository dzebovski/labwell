import { notFound } from "next/navigation";

import { DirectionPage } from "@/components/direction-page/direction-page";
import { getRouteParams } from "@/lib/catalog";
import { requireRouteTarget, routeMetadata } from "@/lib/content-route";
import { getBrandPageModel } from "@/lib/site-content/directions";

type Props = { params: Promise<{ locale: string; brandSlug: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return getRouteParams("/brands", ["brandSlug"]);
}

export async function generateMetadata({ params }: Props) {
  const { locale, brandSlug } = await params;
  return routeMetadata(locale, `/brands/${brandSlug}`);
}

export default async function BrandOverviewPage({ params }: Props) {
  const { locale: localeSegment, brandSlug } = await params;
  const { locale, target } = requireRouteTarget(localeSegment, `/brands/${brandSlug}`);
  if (target.type !== "page") notFound();

  return <DirectionPage page={await getBrandPageModel(target.page, locale)} locale={locale} />;
}
