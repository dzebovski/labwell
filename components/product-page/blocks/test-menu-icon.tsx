/**
 * Line icons of the test menu categories (24 × 24, one path each). The keys are group ids of
 * `content/test-menus/{slug}/tests.json`; the paths come from the mockup V13-T1-TestMenu.
 */
const paths: Readonly<Record<string, string>> = {
  "thyroid":
    "M12 13c-1.3 0-2 .7-2.7 2-.9 1.8-1.8 3.2-3.2 3.2C3.9 18.2 3 15.6 3 12.6 3 9 4.3 5 6.4 5c2 0 2.5 2.3 2.9 4.4.3 1.7 1.2 2.5 2.7 2.5s2.4-.8 2.7-2.5C15.1 7.3 15.6 5 17.6 5 19.7 5 21 9 21 12.6c0 3-.9 5.6-3.1 5.6-1.4 0-2.3-1.4-3.2-3.2-.7-1.3-1.4-2-2.7-2z",
  "tumor-markers":
    "M12 3C9.5 3 8 4.5 8 6.5c0 3.2 4.5 7.5 8.5 14.5M12 3c2.5 0 4 1.5 4 3.5 0 3.2-4.5 7.5-8.5 14.5",
  "fertility":
    "M7 8a5 5 0 1 0 10 0a5 5 0 1 0 -10 0M12 13v8M8.5 17.5h7",
  "autoimmune":
    "M12 3l7 3v5c0 4.5-3 8-7 10-4-2-7-5.5-7-10V6zM9.5 9.5l5 5M14.5 9.5l-5 5",
  "infectious-disease":
    "M7 12a5 5 0 1 0 10 0a5 5 0 1 0 -10 0M12 7V3M12 21v-4M7 12H3M21 12h-4M8.5 8.5 5.7 5.7M18.3 18.3l-2.8-2.8M15.5 8.5l2.8-2.8M5.7 18.3l2.8-2.8M10.5 3h3M10.5 21h3M3 10.5v3M21 10.5v3",
  "inflammation-monitoring":
    "M12 21a6.5 6.5 0 0 0 6.5-6.5c0-4.5-4-6-4.5-11-3 1.5-4.5 4.5-4 7.5-1.2-.4-2-1.3-2.2-2.5C6.3 10 5.5 12 5.5 14.5A6.5 6.5 0 0 0 12 21z",
  "torch":
    "M9.5 5.5a2.5 2.5 0 1 0 5 0a2.5 2.5 0 1 0 -5 0M9 10.5c-3 2-3.5 9.5 3 9.5s6-7.5 3-9.5c-1.5-1-4.5-1-6 0zM12 13v3",
  "bone-metabolism":
    "M8.5 13.5l5-5C12.5 6 14 4 16 4c1.3 0 2 1 2 2 1 0 2 .7 2 2 0 2-2 3.5-4.5 2.5l-5 5C11.5 18 10 20 8 20c-1.3 0-2-1-2-2-1 0-2-.7-2-2 0-2 2-3.5 4.5-2.5z",
  "ebv":
    "M12 3l7.8 4.5v9L12 21l-7.8-4.5v-9zM9 12a3 3 0 1 0 6 0a3 3 0 1 0 -6 0",
  "cardiac":
    "M19 14c1.5-1.5 3-3.2 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.8 0-3 .5-4.5 2-1.5-1.5-2.7-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4 3 5.5l7 7ZM3.5 12h6l1-2 2 4.5 2-6 1.5 3.5h4.5",
  "prenatal-screening":
    "M3 12a9 9 0 1 0 18 0a9 9 0 1 0 -18 0M8.5 9.5a2 2 0 1 0 4 0a2 2 0 1 0 -4 0M12.5 11.5c3 .5 4 3 2.5 4.5-2 2-5.5.5-6-2",
  "hypertension":
    "M4.5 17a9 9 0 1 1 15 0M12 13l4-4.5M12 6v1.5M6 12h1.5M16.5 12H18",
  "glyco-metabolism":
    "M12 3s-6 6.5-6 11a6 6 0 0 0 12 0c0-4.5-6-11-6-11zM9.5 14h5M12 11.5v5",
  "coagulation-markers":
    "M9 4s-5 5.5-5 9.5a5 5 0 0 0 10 0C14 9.5 9 4 9 4zM17 10l4 4M21 10l-4 4M17 17h4",
  "stat-x":
    "M13 3 5 14h6l-1 7 8-11h-6z",
  "metabolism":
    "M4 11a8 8 0 0 1 14-4.5L20 9M20 4v5h-5M20 13a8 8 0 0 1-14 4.5L4 15M4 20v-5h5",
  "kidney-function":
    "M9 5C5.5 5 4 8 4 12s1.5 7 4.5 7c2 0 2.5-1.5 2.5-3s-1.5-2-1.5-4S11 9.5 11 8s-.5-3-2-3zM15 5c3.5 0 5 3 5 7s-1.5 7-4.5 7c-2 0-2.5-1.5-2.5-3s1.5-2 1.5-4S13 9.5 13 8s.5-3 2-3z",
  "anemia":
    "M3.5 10a5.5 5.5 0 1 0 11 0a5.5 5.5 0 1 0 -11 0M7 10a2 2 0 1 0 4 0a2 2 0 1 0 -4 0M13.5 17a3.5 3.5 0 1 0 7 0a3.5 3.5 0 1 0 -7 0",
  "hepatic-fibrosis":
    "M3 9c0-2 1.5-3.5 4-3.5h9c3 0 5 1.5 5 3.5 0 3-4 4-7 5s-4 4.5-7 4.5S3 14 3 9zM13 5.5V10",
  "drug-monitoring":
    "M10 20.5a4.95 4.95 0 0 1-7-7l10-10a4.95 4.95 0 0 1 7 7zM8.5 8.5l7 7",
  "veterinary-testing":
    "M12 12c-2.5 0-5 3-5 5.5 0 1.5 1 2.5 2.5 2.5 1 0 1.5-.5 2.5-.5s1.5.5 2.5.5c1.5 0 2.5-1 2.5-2.5C17 15 14.5 12 12 12zM3.5 11a1.5 1.5 0 1 0 3 0a1.5 1.5 0 1 0 -3 0M7.5 6.5a1.5 1.5 0 1 0 3 0a1.5 1.5 0 1 0 -3 0M13.5 6.5a1.5 1.5 0 1 0 3 0a1.5 1.5 0 1 0 -3 0M17.5 11a1.5 1.5 0 1 0 3 0a1.5 1.5 0 1 0 -3 0",
  "neurology":
    "M12 5.5A3 3 0 0 0 6.5 6 3.5 3.5 0 0 0 4 11a3.5 3.5 0 0 0 1.5 5.5A3.5 3.5 0 0 0 12 18zM12 5.5a3 3 0 0 1 5.5.5A3.5 3.5 0 0 1 20 11a3.5 3.5 0 0 1-1.5 5.5A3.5 3.5 0 0 1 12 18zM12 5.5V18",
  // Biochemistry groups without a counterpart in the CLIA menu.
  "inorganic-ion":
    "M7.5 15.5m-4.5 0a4.5 4.5 0 1 0 9 0a4.5 4.5 0 1 0-9 0M16.5 8m-4.5 0a4.5 4.5 0 1 0 9 0a4.5 4.5 0 1 0-9 0M5.5 15.5h4M14.5 8h4M16.5 6v4",
  "lipids":
    "M7 3.5a3 3 0 1 0 0 6a3 3 0 1 0 0-6zM17 3.5a3 3 0 1 0 0 6a3 3 0 1 0 0-6zM6 9.5c-1.5 2 1.5 3.5 0 5.5s1.5 3.5 0 5.5M9 9.5c-1.5 2 1.5 3.5 0 5.5s1.5 3.5 0 5.5M16 9.5c-1.5 2 1.5 3.5 0 5.5s1.5 3.5 0 5.5M19 9.5c-1.5 2 1.5 3.5 0 5.5s1.5 3.5 0 5.5",
  "pancreatic":
    "M3 9.5C3 7 5 5.5 7.5 6c2 .4 3 2 5 2.5 3 .8 8.5.5 8.5 3.5 0 2.5-3.5 3-6.5 3-2.5 0-3.5 3.5-6.5 3.5C4.5 18.5 3 14 3 9.5zM6.5 11c3 1.5 6.5 1.5 10.5 1",
  "ise":
    "M9.5 3h5v10.5a2.5 2.5 0 0 1-5 0zM9.5 7h5M12 16v2M4 14v4.5a2.5 2.5 0 0 0 2.5 2.5h11a2.5 2.5 0 0 0 2.5-2.5V14",
};

/** Biochemistry groups that share an icon with a CLIA group. */
const aliases: Readonly<Record<string, string>> = {
  "diabetes": "glyco-metabolism",
  "hepatic": "hepatic-fibrosis",
  "inflammation": "inflammation-monitoring",
  "renal": "kidney-function",
  "immune": "autoimmune",
  "rheumatism": "bone-metabolism",
  "therapeutic-drug-monitoring": "drug-monitoring",
};

/** A test tube: a group added to the data later still gets an icon. */
const fallback = "M9 3h6M10 3v14.5a2 2 0 0 0 4 0V3M10 11h4";

export function TestMenuIcon({
  groupId,
  size = 22,
  strokeWidth = 1.7,
}: {
  groupId: string;
  size?: number;
  strokeWidth?: number;
}) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d={paths[aliases[groupId] ?? groupId] ?? fallback} />
    </svg>
  );
}
