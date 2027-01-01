import type { ComponentProps, ReactNode } from "react";

import { cx } from "@/lib/cx";

import styles from "./text-field.module.css";

type FieldProps = {
  id: string;
  label: string;
  error?: string;
  containerClassName?: string;
};

const errorId = (id: string) => `${id}-message`;

/** What the browser and screen readers know about the error under the field. */
function errorProps({ id, error }: FieldProps) {
  return { "aria-invalid": Boolean(error), "aria-describedby": error ? errorId(id) : undefined };
}

function Field({ id, label, error, containerClassName, children }: FieldProps & { children: ReactNode }) {
  return (
    <div className={cx(styles.fieldGroup, containerClassName)}>
      <label htmlFor={id} className={styles.fieldLabel}>
        {label}
      </label>
      <div className={cx(styles.inputShell, error && styles.inputShellError)}>{children}</div>
      {error ? (
        <p id={errorId(id)} className={styles.fieldError}>
          {error}
        </p>
      ) : null}
    </div>
  );
}

/** One line of text with its label and error. */
export function TextField({ label, error, containerClassName, className, ...props }: FieldProps & ComponentProps<"input">) {
  const field = { id: props.id, label, error, containerClassName };
  return (
    <Field {...field}>
      <input className={cx(styles.input, className)} {...errorProps(field)} {...props} />
    </Field>
  );
}

/** Several lines of text with their label and error. */
export function TextArea({ label, error, containerClassName, className, ...props }: FieldProps & ComponentProps<"textarea">) {
  const field = { id: props.id, label, error, containerClassName };
  return (
    <Field {...field}>
      <textarea className={cx(styles.textarea, className)} {...errorProps(field)} {...props} />
    </Field>
  );
}
