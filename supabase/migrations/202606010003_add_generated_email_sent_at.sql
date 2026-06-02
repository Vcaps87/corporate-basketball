alter table public.generated_emails
  add column if not exists sent_at timestamptz;
