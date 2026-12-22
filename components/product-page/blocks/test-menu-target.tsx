"use client";

import { useSearchParams } from "next/navigation";
import { useEffect } from "react";

import { TEST_PARAM, TEST_TARGET_EVENT } from "@/lib/site-search";

/** Marks the test in every category it belongs to and scrolls to the first one. */
function showTest(id: string | null) {
  for (const marked of document.querySelectorAll("[data-test][aria-current]")) marked.removeAttribute("aria-current");
  if (!id) return;

  const matches = document.querySelectorAll<HTMLElement>(`[data-test="${CSS.escape(id)}"]`);
  matches.forEach((match) => match.setAttribute("aria-current", "true"));
  const first = matches[0];
  if (!first) return;

  // Keyboard and screen reader users continue from the test, not from the top of the page.
  first.tabIndex = -1;
  first.focus({ preventScroll: true });
  // The page scrolls smoothly by default; a long way down to a test is a jump, not an animation.
  first.scrollIntoView({ block: "center", behavior: "instant" });
}

/**
 * Links to one test: `/test-menus/{slug}?test={id}` or `/test-menus/{slug}#{id}`.
 * The page stays static: the address is read in the browser. Render it inside <Suspense>.
 */
export function TestMenuTarget() {
  const param = useSearchParams().get(TEST_PARAM);

  useEffect(() => {
    const fromAddress = () => {
      const hash = window.location.hash.slice(1);
      return hash.startsWith("test-") ? hash : param;
    };
    const update = () => showTest(fromAddress());

    update();
    window.addEventListener("hashchange", update);
    // The search dialog asks to show a test again when its address is already open.
    window.addEventListener(TEST_TARGET_EVENT, update);
    return () => {
      window.removeEventListener("hashchange", update);
      window.removeEventListener(TEST_TARGET_EVENT, update);
    };
  }, [param]);

  return null;
}
