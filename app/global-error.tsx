"use client";

import { errorPhone, errorTexts } from "@/app/error-texts";
import { locales } from "@/i18n/config";

/** Own rules with the values of `globals.css`: this screen must work when nothing else has loaded. */
const css = `
body { margin: 0; min-width: 20rem; background: #f3f7f9; color: #0a1927; font: 400 1rem/1.625rem "Onest", "Segoe UI", sans-serif; }
main { display: grid; gap: 2.5rem; max-width: 45rem; margin: 0 auto; padding: 4rem 1.25rem; }
h1, h2 { margin: 0; font-size: 1.75rem; line-height: 2.125rem; font-weight: 700; }
p { margin: 1rem 0 1.5rem; color: #41576b; }
a { color: #115b9a; font-weight: 600; }
a.home { display: inline-flex; align-items: center; min-height: 2.75rem; padding: 0 1.125rem; border-radius: 0.375rem; background: #126fbd; color: #fff; text-decoration: none; }
a.home:hover { background: #115b9a; }
:focus-visible { outline: 3px solid #126fbd; outline-offset: 2px; }
`;

/**
 * The layout itself failed (header, menu, search), so this replaces the whole document. The language is not
 * known here, hence both. The links are plain: a full load is the way to recover.
 */
export default function GlobalError() {
  return (
    <html lang="uk">
      <head>
        <title>{`${errorTexts.uk.title} | LabWell`}</title>
        <style>{css}</style>
      </head>
      <body>
        <main>
          {locales.map((locale, index) => {
            const texts = errorTexts[locale];
            const Heading = index === 0 ? "h1" : "h2";
            return (
              <section key={locale} lang={locale}>
                <Heading>{texts.title}</Heading>
                <p>{texts.text} <a href={errorPhone.href}>{errorPhone.label}</a></p>
                <a className="home" href={`/${locale}`}>{texts.home}</a>
              </section>
            );
          })}
        </main>
      </body>
    </html>
  );
}
