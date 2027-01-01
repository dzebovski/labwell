import { OrderTable } from "@/components/blocks/order-table";
import { Section, SectionHead } from "@/components/ui/section";
import shared from "@/components/ui/shared.module.css";
import type { ItemsModel } from "@/lib/site-content/model";

export function ItemsTable({ items }: { items: ItemsModel }) {
  return (
    <Section id="items" labelledBy="items-title">
      <SectionHead
        id="items-title"
        title={items.h2}
        aside={items.summary ? <span className={shared.caption}>{items.summary}</span> : undefined}
      />
      <OrderTable items={items} caption={items.h2} />
    </Section>
  );
}
