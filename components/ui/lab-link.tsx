import type { ComponentProps } from "react";
import { ArrowUpRight } from "lucide-react";
import Link from "next/link";

import { cx } from "@/lib/cx";

import { buttonClassName, type ButtonSize } from "./button";
import styles from "./lab-link.module.css";

type LabLinkProps = ComponentProps<typeof Link> & {
  variant?: "default" | "button-primary" | "button-secondary";
  /** Of the button variants. */
  size?: ButtonSize;
  trailingArrow?: boolean;
};

/** A link of the site: a text link, or one that looks like a button. */
export function LabLink({ variant = "default", size, trailingArrow = false, className, children, ...props }: LabLinkProps) {
  return (
    <Link
      className={
        variant === "default"
          ? cx(styles.link, className)
          : buttonClassName({ variant: variant === "button-primary" ? "primary" : "secondary", size, className })
      }
      {...props}
    >
      {children}
      {trailingArrow ? <ArrowUpRight aria-hidden="true" size={16} strokeWidth={1.8} /> : null}
    </Link>
  );
}
