"use client";

import {
  createClient,
  INVOICE_REQUESTS_TABLE,
  INVOICES_STORAGE_BUCKET,
} from "@/lib/supabase";
import type { InvoiceRequest } from "@/lib/types";
import {
  ChangeEvent,
  DragEvent,
  useCallback,
  useRef,
  useState,
} from "react";

const MAX_BYTES = 10 * 1024 * 1024;
const ACCEPTED_MIME = new Set([
  "application/pdf",
  "image/jpeg",
  "image/png",
]);

function formatBytes(n: number): string {
  if (n < 1024) return `${n} B`;
  if (n < 1024 * 1024) return `${(n / 1024).toFixed(1)} KB`;
  return `${(n / (1024 * 1024)).toFixed(1)} MB`;
}

function extensionForFile(file: File): string {
  const fromMime =
    file.type === "image/jpeg"
      ? "jpg"
      : file.type === "image/png"
        ? "png"
        : file.type === "application/pdf"
          ? "pdf"
          : null;
  if (fromMime) return fromMime;
  const parts = file.name.split(".");
  const ext = parts.length > 1 ? parts.pop()?.toLowerCase() : "";
  if (ext === "jpeg" || ext === "jpg") return "jpg";
  if (ext === "png") return "png";
  if (ext === "pdf") return "pdf";
  return "bin";
}

function storageObjectName(file: File): string {
  const ext = extensionForFile(file);
  return `${Date.now()}-${crypto.randomUUID().slice(0, 8)}.${ext}`;
}

function isAcceptedFile(file: File): boolean {
  if (file.size > MAX_BYTES) return false;
  if (ACCEPTED_MIME.has(file.type)) return true;
  const ext = file.name.split(".").pop()?.toLowerCase();
  return ext === "pdf" || ext === "jpg" || ext === "jpeg" || ext === "png";
}

type Props = {
  request: InvoiceRequest;
};

export function ClientInvoiceUpload({ request }: Props) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [file, setFile] = useState<File | null>(null);
  const [fileError, setFileError] = useState<string | null>(null);
  const [dragActive, setDragActive] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [success, setSuccess] = useState(request.status === "submitted");

  const pickFile = useCallback((next: File | null) => {
    setFileError(null);
    if (!next) {
      setFile(null);
      return;
    }
    if (!isAcceptedFile(next)) {
      setFile(null);
      setFileError(
        "Please choose a PDF, JPG, or PNG file under 10 MB.",
      );
      return;
    }
    setFile(next);
  }, []);

  function onInputChange(e: ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0] ?? null;
    pickFile(f);
  }

  function onDragOver(e: DragEvent) {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(true);
  }

  function onDragLeave(e: DragEvent) {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
  }

  function onDrop(e: DragEvent) {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    const f = e.dataTransfer.files?.[0] ?? null;
    pickFile(f);
  }

  async function handleSubmit() {
    if (!file) return;
    setSubmitError(null);
    setSubmitting(true);
    try {
      const supabase = createClient();
      const path = `${request.id}/${storageObjectName(file)}`;
      const { error: uploadError } = await supabase.storage
        .from(INVOICES_STORAGE_BUCKET)
        .upload(path, file, { upsert: false });

      if (uploadError) {
        setSubmitError(uploadError.message || "Upload failed.");
        return;
      }

      const { data: urlData } = supabase.storage
        .from(INVOICES_STORAGE_BUCKET)
        .getPublicUrl(path);
      const fileUrl = urlData.publicUrl;

      const { error: updateError } = await supabase
        .from(INVOICE_REQUESTS_TABLE)
        .update({ file_url: fileUrl, status: "submitted" })
        .eq("id", request.id);

      if (updateError) {
        setSubmitError(updateError.message || "Could not save the invoice.");
        return;
      }
      setSuccess(true);
    } catch (err) {
      setSubmitError(
        err instanceof Error
          ? err.message
          : "Something went wrong. Please try again.",
      );
    } finally {
      setSubmitting(false);
    }
  }

  if (success) {
    return (
      <div className="flex w-full max-w-lg flex-col items-center gap-4 rounded-2xl border border-zinc-200 bg-white p-10 text-center shadow-sm dark:border-zinc-700 dark:bg-zinc-900">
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
        <h2 className="text-lg font-semibold text-zinc-900 dark:text-zinc-50">
          Invoice received
        </h2>
        <p className="text-sm text-zinc-600 dark:text-zinc-400">
          Thank you. Your invoice has been submitted successfully.
        </p>
      </div>
    );
  }

  return (
    <div className="flex w-full max-w-lg flex-col gap-6">
      <div className="rounded-2xl border border-zinc-200 bg-white p-8 shadow-sm dark:border-zinc-700 dark:bg-zinc-900">
        <p className="text-sm text-zinc-600 dark:text-zinc-400">
          Invoice requested for{" "}
          <span className="font-semibold text-zinc-900 dark:text-zinc-100">
            {request.first_name} {request.last_name}
          </span>
        </p>
      </div>

      <div className="rounded-2xl border border-zinc-200 bg-white p-8 shadow-sm dark:border-zinc-700 dark:bg-zinc-900">
        <p className="mb-4 text-sm font-medium text-zinc-900 dark:text-zinc-100">
          Upload your invoice
        </p>
        <p className="mb-4 text-sm text-zinc-600 dark:text-zinc-400">
          Drag and drop a file here, or click to browse. PDF, JPG, or PNG, max
          10 MB.
        </p>

        <input
          ref={inputRef}
          type="file"
          accept=".pdf,.jpg,.jpeg,.png,application/pdf,image/jpeg,image/png"
          className="sr-only"
          onChange={onInputChange}
        />

        <button
          type="button"
          onDragOver={onDragOver}
          onDragLeave={onDragLeave}
          onDrop={onDrop}
          onClick={() => inputRef.current?.click()}
          className={`flex min-h-[140px] w-full cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed px-4 py-8 text-center transition ${
            dragActive
              ? "border-zinc-500 bg-zinc-50 dark:border-zinc-400 dark:bg-zinc-800/50"
              : "border-zinc-300 bg-zinc-50/50 hover:border-zinc-400 dark:border-zinc-600 dark:bg-zinc-800/30"
          }`}
        >
          <span className="text-sm text-zinc-700 dark:text-zinc-300">
            Drop your invoice here or click to select
          </span>
        </button>

        {fileError ? (
          <p className="mt-3 text-sm text-red-600 dark:text-red-400" role="alert">
            {fileError}
          </p>
        ) : null}

        {file ? (
          <div className="mt-4 rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-2 text-sm dark:border-zinc-600 dark:bg-zinc-800/50">
            <span className="font-medium text-zinc-900 dark:text-zinc-100">
              {file.name}
            </span>
            <span className="text-zinc-500 dark:text-zinc-400">
              {" "}
              · {formatBytes(file.size)}
            </span>
          </div>
        ) : null}

        {submitError ? (
          <p className="mt-3 text-sm text-red-600 dark:text-red-400" role="alert">
            {submitError}
          </p>
        ) : null}

        <button
          type="button"
          disabled={!file || submitting}
          onClick={handleSubmit}
          className="mt-6 w-full rounded-lg bg-zinc-900 px-4 py-3 text-sm font-semibold text-white transition hover:bg-zinc-800 disabled:cursor-not-allowed disabled:opacity-50 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-200"
        >
          {submitting ? "Submitting…" : "Submit Invoice"}
        </button>
      </div>
    </div>
  );
}
