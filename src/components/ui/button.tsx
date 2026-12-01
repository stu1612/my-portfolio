import type { ComponentProps } from "react";

type ButtonProps = Omit<ComponentProps<"button">, "className">;

/**
 * The primary button's look, without its display or alignment, so a link can
 * share it (the CV download). Includes `group` for the arrow nudge.
 */
export const buttonClasses =
  "group type-meta bg-ink text-surface focus-ring hover:bg-accent focus-visible:bg-accent cursor-pointer items-center gap-2 rounded-sm px-6 py-4";

/**
 * The primary button: an ink block with a mono label and an arrow. Hover and
 * :focus-visible look identical (accent block, arrow nudge). Only the arrow
 * moves, with transform, and only when motion is OK.
 */
export function Button({ children, type = "button", ...rest }: ButtonProps) {
  return (
    <button
      type={type}
      {...rest}
      className={`${buttonClasses} inline-flex justify-self-start aria-disabled:cursor-progress`}
    >
      {children}
      <span
        aria-hidden="true"
        className="inline-block duration-(--duration-link) ease-(--ease-out-soft) motion-safe:transition-[translate] motion-safe:group-hover:translate-x-1 motion-safe:group-focus-visible:translate-x-1"
      >
        →
      </span>
    </button>
  );
}
