"use client";

import { useParams } from "next/navigation";

import { errorPhone, errorTexts } from "@/app/error-texts";
import { StatusPage } from "@/components/patterns/status-page";
import { Button } from "@/components/ui/button";
import { LabLink } from "@/components/ui/lab-link";
import { defaultLocale, isLocale } from "@/i18n/config";
import { withLocale } from "@/lib/locale-routing";

/** A page that failed to render, inside the normal layout. React has already written the error to the console. */
export default function ErrorPage({ retry }: { error: unknown; retry: () => void }) {
  const params = useParams<{ locale?: string }>();
  const locale = params.locale && isLocale(params.locale) ? params.locale : defaultLocale;
  const texts = errorTexts[locale];

  return (
    <StatusPage
      title={texts.title}
      text={<>{texts.text} <LabLink href={errorPhone.href}>{errorPhone.label}</LabLink></>}
    >
      <Button onClick={() => retry()}>{texts.retry}</Button>
      <LabLink href={withLocale(locale, "/")} variant="button-secondary">{texts.home}</LabLink>
    </StatusPage>
  );
}
