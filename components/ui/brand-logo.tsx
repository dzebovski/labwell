import Image from "next/image";

import type { CardBrand } from "@/lib/site-content/direction-model";

import styles from "./brand-logo.module.css";

/** The logo of a brand, or its name while there is no logo. The block around it sets the height of the image. */
export function BrandLogo({ brand }: { brand: CardBrand }) {
  return brand.logo ? (
    <Image src={brand.logo.src} alt={brand.name} width={brand.logo.width} height={brand.logo.height} className={styles.logo} />
  ) : (
    <strong className={styles.name}>{brand.name}</strong>
  );
}
