import type { Metadata } from "next";
import type { ReactNode } from "react";

import { onest } from "@/app/fonts";
import { JsonLdScripts } from "@/components/product-page/blocks/json-ld";
import { SiteFooter } from "@/components/patterns/site-footer";
import { SiteHeader } from "@/components/patterns/site-header";
import styles from "@/components/labwell-ui.module.css";
import { company } from "@/content/company";
import { defaultLocale, isLocale, locales } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { withLocale } from "@/lib/locale-routing";
import { SITE_URL } from "@/lib/site-config";
import { buildSiteJsonLd } from "@/lib/site-content/jsonld-site";
import { loadShared } from "@/lib/site-content/load";
import { navPhoto } from "@/lib/site-content/nav-photo";
import { buildFooter } from "@/lib/site-footer";
import { buildHeaderNavigation } from "@/lib/site-navigation";

import "../globals.css";

type LocaleLayoutProps = Readonly<{
  children: ReactNode;
  params: Promise<{ locale: string }>;
}>;

export function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

export async function generateMetadata({
  params,
}: LocaleLayoutProps): Promise<Metadata> {
  const { locale } = await params;

  if (!isLocale(locale)) {
    return {};
  }

  const dictionary = await getDictionary(locale);

  return {
    // Relative canonical, hreflang and image addresses of every page resolve against this.
    metadataBase: new URL(SITE_URL),
    // Page titles come without the site name; the template appends it.
    title: { template: `%s | ${dictionary.metadata.title}`, default: dictionary.metadata.title },
    description: company.description[locale],
    alternates: {
      languages: {
        uk: "/uk",
        en: "/en",
      },
    },
  };
}

export default async function LocaleLayout({
  children,
  params,
}: LocaleLayoutProps) {
  const { locale: requested } = await params;
  // An unknown language (/foo.php) still gets the header and the footer; the page itself answers 404.
  const locale = isLocale(requested) ? requested : defaultLocale;

  const dictionary = await getDictionary(locale);
  const navItems = buildHeaderNavigation(locale, dictionary.navigation, { photoFor: navPhoto });
  const { contact } = loadShared(locale);
  const footer = buildFooter(navItems, { companyTitle: dictionary.footer.company, contact });

  return (
    <html
      lang={locale}
      className={`${onest.variable} h-full scroll-smooth antialiased`}
    >
      <body className="flex min-h-full flex-col">
        <a href="#main-content" className={styles.skipLink}>{dictionary.accessibility.skipToContent}</a>
        <div className={styles.siteHeaderWrap}>
          <SiteHeader
            navItems={navItems}
            homeHref={withLocale(locale, "/")}
            megaMenu={dictionary.megaMenu}
            mobileMenu={dictionary.mobileMenu}
            search={{ locale, labels: dictionary.siteSearch }}
            cta={{ label: dictionary.header.contact, href: withLocale(locale, "/contacts") }}
            languageSwitcher={{
              currentLocale: locale,
              label: dictionary.languageSwitcher.label,
              currentLabel: dictionary.languageSwitcher.currentLabel.replace("{name}", dictionary.languageSwitcher[locale]),
              names: {
                uk: dictionary.languageSwitcher.uk,
                en: dictionary.languageSwitcher.en,
              },
            }}
            accessibility={{
              home: dictionary.accessibility.home,
              primaryNavigation: dictionary.accessibility.primaryNavigation,
              mobileNavigation: dictionary.accessibility.mobileNavigation,
              openMenu: dictionary.accessibility.openMenu,
              closeMenu: dictionary.accessibility.closeMenu,
            }}
          />
        </div>
        {/* Target of the skip link; it stands before the page, so no page needs an id for it. */}
        <span id="main-content" tabIndex={-1} className="outline-none" />
        {children}
        <SiteFooter
          locale={locale}
          homeHref={withLocale(locale, "/")}
          privacyHref={withLocale(locale, "/privacy")}
          model={footer}
          labels={{
            navigation: dictionary.footer.navigation,
            copyright: dictionary.footer.copyright,
            home: dictionary.accessibility.home,
            contacts: dictionary.navigation.contacts,
            privacy: dictionary.pages.privacy,
          }}
        />
        <JsonLdScripts data={buildSiteJsonLd({ siteUrl: SITE_URL, locale, contact })} />
      </body>
    </html>
  );
}
