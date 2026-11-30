import type { ComponentProps } from "react";

type ButtonProps = Omit<ComponentProps<"button">, "className">;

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
      className="group type-meta bg-ink text-surface focus-ring hover:bg-accent focus-visible:bg-accent inline-flex cursor-pointer items-center gap-2 justify-self-start rounded-sm px-6 py-4 aria-disabled:cursor-progress"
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
