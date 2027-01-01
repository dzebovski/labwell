import type {
  ButtonHTMLAttributes,
  ComponentProps,
  InputHTMLAttributes,
  ReactNode,
} from "react";
import { forwardRef } from "react";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";

import styles from "@/components/labwell-ui.module.css";

function cx(...classes: Array<string | false | null | undefined>) {
  return classes.filter(Boolean).join(" ");
}

type ButtonVariant = "primary" | "secondary";
type ButtonSize = "md" | "lg";

const buttonVariants: Record<ButtonVariant, string> = {
  primary: styles.buttonPrimary,
  secondary: styles.buttonSecondary,
};

const buttonSizes: Record<ButtonSize, string> = {
  md: styles.sizeMd,
  lg: styles.sizeLg,
};

export function buttonClassName({
  variant = "primary",
  size = "md",
  className,
}: {
  variant?: ButtonVariant;
  size?: ButtonSize;
  className?: string;
} = {}) {
  return cx(
    styles.button,
    buttonVariants[variant],
    buttonSizes[size],
    className,
  );
}

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: ButtonVariant;
  size?: ButtonSize;
};

export function Button({
  variant = "primary",
  size = "md",
  className,
  type = "button",
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      className={buttonClassName({ variant, size, className })}
      {...props}
    />
  );
}

type IconButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  label: string;
};

export const IconButton = forwardRef<HTMLButtonElement, IconButtonProps>(
  function IconButton(
    { label, className, children, type = "button", ...props },
    ref,
  ) {
    return (
      <button
        ref={ref}
        type={type}
        aria-label={label}
        title={label}
        className={cx(styles.iconButton, className)}
        {...props}
      >
        {children}
      </button>
    );
  },
);

type TextFieldProps = InputHTMLAttributes<HTMLInputElement> & {
  id: string;
  label: string;
  error?: string;
  containerClassName?: string;
};

export function TextField({
  label,
  error,
  id,
  className,
  containerClassName,
  ...props
}: TextFieldProps) {
  const messageId = error ? `${id}-message` : undefined;

  return (
    <div className={cx(styles.fieldGroup, containerClassName)}>
      <label htmlFor={id} className={styles.fieldLabel}>
        {label}
      </label>
      <div className={cx(styles.inputShell, Boolean(error) && styles.inputShellError)}>
        <input
          id={id}
          className={cx(styles.input, className)}
          aria-invalid={Boolean(error)}
          aria-describedby={messageId}
          {...props}
        />
      </div>
      {error ? (
        <p id={messageId} className={styles.fieldError}>
          {error}
        </p>
      ) : null}
    </div>
  );
}

export function Badge({ children }: { children: ReactNode }) {
  return <span className={styles.badge}>{children}</span>;
}

type LabLinkProps = ComponentProps<typeof Link> & {
  variant?: "default" | "button-primary" | "button-secondary";
  size?: ButtonSize;
  trailingArrow?: boolean;
};

export function LabLink({
  variant = "default",
  size = "md",
  trailingArrow = false,
  className,
  children,
  ...props
}: LabLinkProps) {
  const isButton = variant !== "default";
  const variantClass =
    variant === "button-primary"
      ? styles.linkButtonPrimary
      : variant === "button-secondary"
        ? styles.linkButtonSecondary
        : undefined;

  return (
    <Link
      className={cx(
        isButton ? styles.linkButton : styles.link,
        variantClass,
        isButton && buttonSizes[size],
        className,
      )}
      {...props}
    >
      {children}
      {trailingArrow ? (
        <ArrowUpRight aria-hidden="true" size={16} strokeWidth={1.8} />
      ) : null}
    </Link>
  );
}
