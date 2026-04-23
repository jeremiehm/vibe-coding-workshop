"use client";

import { createClient, INVOICE_REQUESTS_TABLE } from "@/lib/supabase";
import { FormEvent, useMemo, useState } from "react";

type SuccessPayload = {
  id: string;
  firstName: string;
  lastName: string;
  sendingMethod: "email" | "phone";
  email: string;
  phone: string;
};

export function RequestForm() {
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [sendingMethod, setSendingMethod] = useState<"email" | "phone">(
    "email",
  );
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<SuccessPayload | null>(null);
  const [copied, setCopied] = useState(false);

  const clientLink = useMemo(() => {
    if (typeof window === "undefined" || !success?.id) return "";
    return `${window.location.origin}/client/${success.id}`;
  }, [success?.id]);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const supabase = createClient();
      const fn = firstName.trim();
      const ln = lastName.trim();
      const em = email.trim();
      const ph = phone.trim();

      const { data, error: insertError } = await supabase
        .from(INVOICE_REQUESTS_TABLE)
        .insert({
          first_name: fn,
          last_name: ln,
          email: em,
          phone: ph,
          sending_method: sendingMethod,
        })
        .select("id")
        .single();

      if (insertError) {
        setError(insertError.message || "Something went wrong. Please try again.");
        return;
      }
      if (!data?.id) {
        setError("Could not create the request.");
        return;
      }
      setSuccess({
        id: data.id,
        firstName: fn,
        lastName: ln,
        sendingMethod,
        email: em,
        phone: ph,
      });
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong. Please try again.",
      );
    } finally {
      setSubmitting(false);
    }
  }

  async function copyClientLink() {
    if (!clientLink) return;
    try {
      await navigator.clipboard.writeText(clientLink);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  }

  if (success) {
    const clientLabel = `${success.firstName} ${success.lastName}`;
    const viaChannel =
      success.sendingMethod === "email"
        ? { label: "email" as const, value: success.email }
        : { label: "phone" as const, value: success.phone };

    return (
      <div className="flex w-full flex-col items-center gap-6 text-center">
        <div
          className="flex h-14 w-14 items-center justify-center rounded-full bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-400"
          aria-hidden
        >
          <svg
            className="h-8 w-8"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={2}
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M5 13l4 4L19 7"
            />
          </svg>
        </div>

        <div className="space-y-2">
          <h2 className="text-lg font-semibold text-zinc-900 dark:text-zinc-50">
            Request sent
          </h2>
          <p className="text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
            Thank you. Your request has been successfully sent to{" "}
            <span className="font-semibold text-zinc-900 dark:text-zinc-100">
              {clientLabel}
            </span>{" "}
            via{" "}
            <span className="font-semibold text-zinc-900 dark:text-zinc-100">
              {viaChannel.label}
            </span>{" "}
            at{" "}
            <span className="font-semibold text-zinc-900 dark:text-zinc-100">
              {viaChannel.value}
            </span>
            .
          </p>
        </div>

        <div className="w-full space-y-2 text-left">
          <p className="text-sm font-medium text-zinc-900 dark:text-zinc-100">
            Client upload link
          </p>
          <p className="text-xs text-zinc-500 dark:text-zinc-400">
            Share this URL with your client so they can upload their invoice.
          </p>
          <div className="flex flex-col gap-2 sm:flex-row sm:items-stretch">
            <div className="min-w-0 flex-1 break-all rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-2 font-mono text-xs text-zinc-800 dark:border-zinc-600 dark:bg-zinc-800/50 dark:text-zinc-200">
              {clientLink}
            </div>
            <button
              type="button"
              onClick={copyClientLink}
              className="shrink-0 rounded-lg border border-zinc-300 bg-white px-4 py-2 text-sm font-medium text-zinc-900 transition hover:bg-zinc-50 dark:border-zinc-600 dark:bg-zinc-800 dark:text-zinc-100 dark:hover:bg-zinc-700"
            >
              {copied ? "Copied" : "Copy"}
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="flex w-full max-w-md flex-col gap-4"
    >
      <h1 className="mb-2 text-xl font-semibold text-zinc-900 dark:text-zinc-50">
        Request an invoice
      </h1>
      <p className="mb-2 text-sm text-zinc-600 dark:text-zinc-400">
        Fill in your details to generate a link for your client.
      </p>

      {error ? (
        <p
          className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-800 dark:border-red-900 dark:bg-red-950/40 dark:text-red-200"
          role="alert"
        >
          {error}
        </p>
      ) : null}

      <div className="grid gap-4 sm:grid-cols-2">
        <label className="flex flex-col gap-1 text-sm font-medium">
          First name
          <input
            required
            type="text"
            name="firstName"
            autoComplete="given-name"
            value={firstName}
            onChange={(e) => setFirstName(e.target.value)}
            className="rounded-lg border border-zinc-300 bg-white px-3 py-2 text-base font-normal text-zinc-900 outline-none ring-zinc-400 focus:ring-2 dark:border-zinc-600 dark:bg-zinc-900 dark:text-zinc-100"
          />
        </label>
        <label className="flex flex-col gap-1 text-sm font-medium">
          Last name
          <input
            required
            type="text"
            name="lastName"
            autoComplete="family-name"
            value={lastName}
            onChange={(e) => setLastName(e.target.value)}
            className="rounded-lg border border-zinc-300 bg-white px-3 py-2 text-base font-normal text-zinc-900 outline-none ring-zinc-400 focus:ring-2 dark:border-zinc-600 dark:bg-zinc-900 dark:text-zinc-100"
          />
        </label>
      </div>

      <label className="flex flex-col gap-1 text-sm font-medium">
        Email
        <input
          required
          type="email"
          name="email"
          autoComplete="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="rounded-lg border border-zinc-300 bg-white px-3 py-2 text-base font-normal text-zinc-900 outline-none ring-zinc-400 focus:ring-2 dark:border-zinc-600 dark:bg-zinc-900 dark:text-zinc-100"
        />
      </label>

      <label className="flex flex-col gap-1 text-sm font-medium">
        Phone number
        <input
          required
          type="tel"
          name="phone"
          autoComplete="tel"
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
          className="rounded-lg border border-zinc-300 bg-white px-3 py-2 text-base font-normal text-zinc-900 outline-none ring-zinc-400 focus:ring-2 dark:border-zinc-600 dark:bg-zinc-900 dark:text-zinc-100"
        />
      </label>

      <label className="flex flex-col gap-1 text-sm font-medium">
        Preferred sending method
        <select
          required
          name="sendingMethod"
          value={sendingMethod}
          onChange={(e) =>
            setSendingMethod(e.target.value as "email" | "phone")
          }
          className="rounded-lg border border-zinc-300 bg-white px-3 py-2 text-base font-normal text-zinc-900 outline-none ring-zinc-400 focus:ring-2 dark:border-zinc-600 dark:bg-zinc-900 dark:text-zinc-100"
        >
          <option value="email">Email</option>
          <option value="phone">Phone</option>
        </select>
      </label>

      <button
        type="submit"
        disabled={submitting}
        className="mt-2 rounded-lg bg-zinc-900 px-4 py-3 text-sm font-semibold text-white transition hover:bg-zinc-800 disabled:cursor-not-allowed disabled:opacity-60 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-200"
      >
        {submitting ? "Sending…" : "Send"}
      </button>
    </form>
  );
}
