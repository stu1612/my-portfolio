import type { ComponentProps, ReactNode } from "react";

type CommonProps = {
  id: string;
  label: ReactNode;
  /** Shown under the control, read with it (aria-describedby). */
  hint?: ReactNode;
  /** Replaces nothing: shown under the hint with an icon, and marks the control invalid. */
  error?: string;
};

type InputProps = CommonProps & {
  multiline?: false;
} & Omit<ComponentProps<"input">, "id" | "className">;

type TextAreaProps = CommonProps & {
  multiline: true;
} & Omit<ComponentProps<"textarea">, "id" | "className">;

// Framed field (design option A). The border is ink-muted, never hairline:
// a field's edge is a UI boundary and needs 3:1 against the page.
const control =
  "w-full rounded-md border border-ink-muted bg-surface-raised px-4 py-2 text-body text-ink focus-ring aria-invalid:border-error";

/** A labelled text input or textarea with an optional hint and error. */
export function Field(props: InputProps | TextAreaProps) {
  const { id, label, hint, error } = props;
  const hintId = hint ? `${id}-hint` : undefined;
  const errorId = error ? `${id}-error` : undefined;
  const describedBy = [hintId, errorId].filter(Boolean).join(" ") || undefined;
  const a11y = {
    id,
    "aria-invalid": error ? true : undefined,
    "aria-describedby": describedBy,
  };

  return (
    <div className="grid gap-2">
      <label htmlFor={id} className="type-meta">
        {label}
      </label>
      {props.multiline ? (
        <textarea
          {...omitCommon(props)}
          {...a11y}
          className={`${control} min-h-40 resize-y`}
        />
      ) : (
        <input {...omitCommon(props)} {...a11y} className={control} />
      )}
      {hint && (
        <p id={hintId} className="type-meta text-ink-muted">
          {hint}
        </p>
      )}
      {error && (
        <p
          id={errorId}
          className="text-body-sm text-error flex items-start gap-2"
        >
          <WarningIcon />
          {error}
        </p>
      )}
    </div>
  );
}

function omitCommon<T extends CommonProps & { multiline?: boolean }>(props: T) {
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const { id, label, hint, error, multiline, ...rest } = props;
  return rest;
}

/** The warning triangle used by field errors and the not-sent panel. */
export function WarningIcon() {
  return (
    <svg
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      aria-hidden="true"
      className="mt-0.5 size-4 flex-none"
    >
      <path d="M8 1.5 15 14H1L8 1.5Z" />
      <path d="M8 6v4M8 11.5v1" />
    </svg>
  );
}
