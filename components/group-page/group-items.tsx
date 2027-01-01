import type { CSSProperties } from "react";

import { ArrowUp } from "lucide-react";

import { OrderTable } from "@/components/blocks/order-table";
import { Badge } from "@/components/ui/badge";
import { EyebrowHead } from "@/components/ui/eyebrow-head";
import { LabLink } from "@/components/ui/lab-link";
import { Photo } from "@/components/ui/photo";
import { keepModelNames, Section } from "@/components/ui/section";
import shared from "@/components/ui/shared.module.css";
import type { GroupItemModel, GroupPageModel } from "@/lib/site-content/group-model";

import styles from "./group-items.module.css";
import { PrefillLink } from "./prefill-link";

/** G3: one article per product, with an anchor. */
export function GroupItems({
  items,
  labels,
}: {
  items: NonNullable<GroupPageModel["items"]>;
  labels: { askPrefill: string };
}) {
  return (
    <Section id="items" labelledBy="items-title">
      <EyebrowHead id="items-title" eyebrow={items.eyebrow} title={keepModelNames(items.h2)} />
      <div className={styles.articles}>
        {items.items.map((item) => (
          <GroupItem key={item.anchor} item={item} labels={labels} />
        ))}
      </div>
    </Section>
  );
}

/** Tables of several products share the heading "Items to order": the caption adds the product unless the heading names it. */
function orderingCaption(product: string, heading: string) {
  return heading.includes(product) ? heading : `${product}. ${heading}`;
}

function GroupItem({
  item,
  labels,
}: {
  item: GroupItemModel;
  labels: { askPrefill: string };
}) {
  return (
    <article id={item.anchor} className={`${shared.card} ${styles.article}`} aria-labelledby={`${item.anchor}-title`}>
      <div className={styles.articleMedia}>
        <div className={styles.articlePhoto}>
          <Photo src={item.imageSrc} alt={item.imageAlt} sizes="(min-width: 64rem) 25rem, 90vw" />
        </div>
      </div>

      <div className={styles.articleBody}>
        <div className={styles.articleHead}>
          <span className={shared.eyebrow}>{item.eyebrow}</span>
          {item.status ? <Badge>{item.status}</Badge> : null}
        </div>
        <h3 id={`${item.anchor}-title`} className={styles.articleTitle}>
          {item.h3}
        </h3>
        <p className={styles.articleText}>{item.text}</p>

        {item.facts.length ? (
          <dl className={styles.itemFacts} style={{ "--count": item.facts.length } as CSSProperties}>
            {item.facts.map((fact) => (
              <div key={`${fact.value}-${fact.label}`} className={styles.itemFact}>
                <dt className={styles.itemFactLabel}>{fact.label}</dt>
                <dd className={styles.itemFactValue}>{fact.value}</dd>
              </div>
            ))}
          </dl>
        ) : null}

        {item.ordering ? (
          <div className={styles.ordering}>
            <h4 className={styles.orderingTitle}>{item.ordering.h3}</h4>
            <OrderTable items={item.ordering.table} caption={orderingCaption(item.h3, item.ordering.h3)} />
          </div>
        ) : null}

        {item.cta || item.backLink ? (
          <div className={styles.articleActions}>
            {item.cta ? (
              <PrefillLink
                href={item.cta.href}
                variant="button-secondary"
                message={labels.askPrefill.replace("{name}", item.h3)}
              >
                {item.cta.label}
              </PrefillLink>
            ) : null}
            {item.backLink ? (
              <LabLink href={item.backLink.href} className={shared.textLink}>
                <ArrowUp size={16} aria-hidden="true" />
                {item.backLink.label.replace(/^↑\s*/, "")}
              </LabLink>
            ) : null}
          </div>
        ) : null}
      </div>
    </article>
  );
}
