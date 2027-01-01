import { locale as getRootLocale } from "next/root-params";

import { StatusPage } from "@/components/patterns/status-page";
import { LabLink } from "@/components/ui/primitives";
import { defaultLocale, isLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { withLocale } from "@/lib/locale-routing";

/** The 404 inside the normal layout. It gets no props, so the language comes from the address (`next/root-params`). */
export default async function NotFoundPage() {
  const requested = await getRootLocale();
  const locale = requested && isLocale(requested) ? requested : defaultLocale;
  const { notFound: texts, pages } = await getDictionary(locale);

  return (
    <StatusPage title={texts.title} text={texts.text}>
      <LabLink href={withLocale(locale, "/")} variant="button-primary">{pages.home}</LabLink>
      <LabLink href={withLocale(locale, "/clinical-directions")} variant="button-secondary">{pages.clinicalDirections}</LabLink>
      <LabLink href={withLocale(locale, "/contacts")} variant="button-secondary">{pages.contacts}</LabLink>
    </StatusPage>
  );
}
