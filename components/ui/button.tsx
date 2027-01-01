import type { ComponentProps } from "react";

import { cx } from "@/lib/cx";

import styles from "./button.module.css";

type ButtonVariant = "primary" | "secondary";
export type ButtonSize = "md" | "lg";

const variants: Record<ButtonVariant, string> = {
  primary: styles.buttonPrimary,
  secondary: styles.buttonSecondary,
};

const sizes: Record<ButtonSize, string> = {
  md: styles.sizeMd,
  lg: styles.sizeLg,
};

/** The look of a button for an element that is not one: links use it. */
export function buttonClassName({
  variant = "primary",
  size = "md",
  className,
}: {
  variant?: ButtonVariant;
  size?: ButtonSize;
  className?: string;
} = {}) {
  return cx(styles.button, variants[variant], sizes[size], className);
}

type ButtonProps = ComponentProps<"button"> & {
  variant?: ButtonVariant;
  size?: ButtonSize;
};

export function Button({ variant, size, className, type = "button", ...props }: ButtonProps) {
  return <button type={type} className={buttonClassName({ variant, size, className })} {...props} />;
}

/** A square button with an icon; `label` is its accessible name and its tooltip. */
export function IconButton({ label, className, type = "button", ...props }: ComponentProps<"button"> & { label: string }) {
  return <button type={type} aria-label={label} title={label} className={cx(styles.iconButton, className)} {...props} />;
}
