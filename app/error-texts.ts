import type { Locale } from "@/i18n/config";

/**
 * Texts of the error screens. Every page loads them in the browser, so they are not in the dictionaries,
 * which would come along whole. The phone is written out because `content/` cannot be read here;
 * it is the one in `content/shared/`.
 */
export const errorPhone = { label: "+38 (067) 405-71-25", href: "tel:+380674057125" };

export const errorTexts: Record<Locale, { title: string; text: string; retry: string; home: string }> = {
  uk: {
    title: "Не вдалося показати сторінку",
    text: "Спробуйте ще раз. Якщо помилка повториться, зателефонуйте нам:",
    retry: "Спробувати ще раз",
    home: "Головна",
  },
  en: {
    title: "This page could not be displayed",
    text: "Please try again. If the error repeats, call us:",
    retry: "Try again",
    home: "Home",
  },
};
