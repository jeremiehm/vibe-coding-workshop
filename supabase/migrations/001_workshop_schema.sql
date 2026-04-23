-- Invoice requests table
create table invoice_requests (
  id uuid default gen_random_uuid() primary key,
  first_name text not null,
  last_name text not null,
  email text not null,
  phone text not null,
  sending_method text check (sending_method in ('email', 'phone')) not null,
  file_url text,
  status text default 'pending' check (status in ('pending', 'submitted')),
  created_at timestamp with time zone default now()
);

-- Row Level Security (workshop demo — not production-ready)
alter table invoice_requests enable row level security;

create policy "Allow anon insert"
  on invoice_requests for insert
  to anon
  with check (true);

create policy "Allow anon select"
  on invoice_requests for select
  to anon
  using (true);

create policy "Allow anon update"
  on invoice_requests for update
  to anon
  using (true)
  with check (true);

-- Storage bucket + policies
insert into storage.buckets (id, name, public)
values ('invoices', 'invoices', true);

create policy "Allow anon upload invoices"
  on storage.objects for insert
  to anon
  with check (bucket_id = 'invoices');

create policy "Allow public read invoices"
  on storage.objects for select
  to public
  using (bucket_id = 'invoices');
