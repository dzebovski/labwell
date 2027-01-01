import { serializeJsonLd } from "@/lib/site-content/jsonld";

/** One script per graph: the layout prints the graph of the site, each page its own. */
export function JsonLdScripts({ data }: { data: Array<Record<string, unknown>> }) {
  return data.map((graph, index) => (
    <script
      key={index}
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: serializeJsonLd(graph) }}
    />
  ));
}
