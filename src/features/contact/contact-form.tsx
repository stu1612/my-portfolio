"use client";

import Link from "next/link";
import {
  useActionState,
  useEffect,
  useRef,
  useState,
  type FormEvent,
  type SyntheticEvent,
} from "react";
import { Button } from "@/components/ui/button";
import { Field, WarningIcon } from "@/components/ui/field";
import { site } from "@/lib/site";
import { sendContact } from "./action";
import {
  contactFields,
  MESSAGE_MIN,
  validateField,
  type ContactField,
} from "./schema";
import { initialContactState } from "./state";

/**
 * The contact form. Each "round" is one form; SEND ANOTHER starts a fresh
 * round (a new key resets the action state).
 */
export function ContactForm() {
  const [round, setRound] = useState(0);
  return (
    <ContactRound
      key={round}
      focusOnMount={round > 0}
      onSendAnother={() => setRound((r) => r + 1)}
    />
  );
}

/** Client results per field: a message, or null once checked and valid. */
type Checked = Partial<Record<ContactField, string | null>>;

function ContactRound({
  focusOnMount,
  onSendAnother,
}: {
  focusOnMount: boolean;
  onSendAnother: () => void;
}) {
  const [state, formAction, pending] = useActionState(
    sendContact,
    initialContactState,
  );
  const [checked, setChecked] = useState<Checked>({});
  const formRef = useRef<HTMLFormElement>(null);
  const startedRef = useRef<HTMLInputElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);

  // When the form was first shown, for the spam check. Set in the browser:
  // the page is prerendered, so a render-time value would be the build time.
  useEffect(() => {
    if (startedRef.current) startedRef.current.value = String(Date.now());
    if (focusOnMount) control(formRef.current, "name")?.focus();
  }, [focusOnMount]);

  useEffect(() => {
    if (state.status === "sent") panelRef.current?.focus();
  }, [state.status]);

  // A client check wins once it has run; otherwise show the server's.
  const errorFor = (field: ContactField) =>
    field in checked ? (checked[field] ?? undefined) : state.errors?.[field];

  function check(field: ContactField, value: string) {
    setChecked((prev) => ({
      ...prev,
      [field]: validateField(field, value) ?? null,
    }));
  }

  // On blur: check anything typed (don't nag while tabbing through).
  function handleBlur(event: SyntheticEvent) {
    const field = fieldOf(event.target);
    if (!field) return;
    const { value } = event.target as HTMLInputElement;
    if (value.trim() !== "" || errorFor(field)) check(field, value);
  }

  // While an error shows, re-check as they type so it clears once fixed.
  function handleChange(event: SyntheticEvent) {
    const field = fieldOf(event.target);
    if (field && errorFor(field)) {
      check(field, (event.target as HTMLInputElement).value);
    }
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    if (pending) {
      event.preventDefault();
      return;
    }
    const data = new FormData(event.currentTarget);
    const results: Checked = {};
    for (const field of contactFields) {
      results[field] =
        validateField(field, String(data.get(field) ?? "")) ?? null;
    }
    setChecked(results);
    const firstInvalid = contactFields.find((field) => results[field]);
    if (firstInvalid) {
      event.preventDefault();
      control(event.currentTarget, firstInvalid)?.focus();
    }
  }

  if (state.status === "sent") {
    const firstName = state.name?.split(/\s+/)[0];
    return (
      <div
        ref={panelRef}
        tabIndex={-1}
        role="status"
        data-dry-run={state.dryRun ? "" : undefined}
        className="frame focus-ring grid gap-2 px-6 pt-4 pb-6"
      >
        <p className="type-meta text-success flex items-center gap-2">
          <CheckIcon />
          Message sent
        </p>
        {/* Placeholder copy for Stu to rewrite. */}
        <p className="text-body-sm">
          Thanks{firstName ? `, ${firstName}` : ""}. I&apos;ll reply to{" "}
          {state.email ?? "you"}, usually within two working days.
        </p>
        <p>
          <Link
            href="/contact"
            onClick={(event) => {
              event.preventDefault();
              onSendAnother();
            }}
            className="type-meta focus-ring hover:text-accent focus-visible:text-accent inline-flex items-center gap-2"
          >
            Send another
          </Link>
        </p>
      </div>
    );
  }

  return (
    <form
      ref={formRef}
      action={formAction}
      onSubmit={handleSubmit}
      onBlur={handleBlur}
      onChange={handleChange}
      noValidate
      aria-label="Contact"
      data-dry-run={state.dryRun ? "" : undefined}
      className="grid gap-6"
    >
      <Field
        id="contact-name"
        name="name"
        label="Name"
        autoComplete="name"
        defaultValue={state.values?.name}
        error={errorFor("name")}
      />
      <Field
        id="contact-email"
        name="email"
        type="email"
        label="Email"
        autoComplete="email"
        spellCheck={false}
        defaultValue={state.values?.email}
        error={errorFor("email")}
      />
      <Field
        id="contact-message"
        name="message"
        multiline
        rows={6}
        label="Message"
        hint={`At least ${MESSAGE_MIN} characters`}
        defaultValue={state.values?.message}
        error={errorFor("message")}
      />

      {/* Spam trap: hidden from people and screen readers, filled by bots. */}
      <div className="sr-only" aria-hidden="true">
        <label htmlFor="contact-website">Website</label>
        <input
          id="contact-website"
          name="website"
          tabIndex={-1}
          autoComplete="off"
          defaultValue=""
        />
      </div>
      <input ref={startedRef} type="hidden" name="startedAt" />

      {state.status === "failed" && (
        <div role="alert" className="frame grid gap-2 px-6 pt-4 pb-6">
          <p className="type-meta text-error flex items-center gap-2">
            <WarningIcon />
            Not sent
          </p>
          <p className="text-body-sm">
            Something went wrong on my side. Your message is still in the form:
            try again, or email{" "}
            <a
              href={`mailto:${site.email}`}
              className="text-accent focus-ring underline underline-offset-3"
            >
              {site.email}
            </a>
            .
          </p>
        </div>
      )}

      <Button type="submit" aria-disabled={pending || undefined}>
        {pending ? "Sending…" : "Send message"}
      </Button>
    </form>
  );
}

function fieldOf(target: EventTarget): ContactField | undefined {
  const name = (target as HTMLInputElement).name;
  return (contactFields as readonly string[]).includes(name)
    ? (name as ContactField)
    : undefined;
}

function control(form: HTMLFormElement | null, field: ContactField) {
  const element = form?.elements.namedItem(field);
  return element instanceof HTMLElement ? element : null;
}

function CheckIcon() {
  return (
    <svg
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      aria-hidden="true"
      className="size-4 flex-none"
    >
      <path d="M2.5 8.5 6 12l7.5-8" />
    </svg>
  );
}
