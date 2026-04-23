export type InvoiceRequest = {
  id: string;
  first_name: string;
  last_name: string;
  email: string;
  phone: string;
  sending_method: "email" | "phone";
  file_url: string | null;
  status: "pending" | "submitted";
  created_at: string;
};
