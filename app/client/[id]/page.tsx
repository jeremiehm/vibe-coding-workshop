import { ClientInvoiceUpload } from "@/components/ClientInvoiceUpload";
import { createClient, INVOICE_REQUESTS_TABLE } from "@/lib/supabase";
import type { InvoiceRequest } from "@/lib/types";
import { notFound } from "next/navigation";

type Props = {
  params: Promise<{ id: string }>;
};

export default async function ClientRequestPage({ params }: Props) {
  const { id } = await params;
  const supabase = createClient();
  const { data, error } = await supabase
    .from(INVOICE_REQUESTS_TABLE)
    .select("*")
    .eq("id", id)
    .maybeSingle();

  if (error || !data) {
    notFound();
  }

  return (
    <div className="flex min-h-full flex-1 flex-col items-center justify-center bg-zinc-100 px-4 py-16 dark:bg-zinc-950">
      <ClientInvoiceUpload request={data as InvoiceRequest} />
    </div>
  );
}
