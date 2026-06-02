alter type public.generated_email_status
  add value if not exists 'sending' before 'sent';

alter table public.generated_emails
  add column if not exists reserved_send_date date;

-- Include sends made before this migration so the first enforced count is accurate.
insert into public.daily_send_counts (user_id, send_date, send_count, updated_at)
select
  user_id,
  (sent_at at time zone 'Europe/London')::date,
  least(count(*)::integer, 5),
  timezone('utc', now())
from public.sent_emails
group by user_id, (sent_at at time zone 'Europe/London')::date
on conflict (user_id, send_date)
do update set
  send_count = excluded.send_count,
  updated_at = timezone('utc', now());

create or replace function public.reserve_daily_send_slot(
  p_user_id uuid,
  p_generated_email_id uuid
)
returns table(send_date date, send_count integer)
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_send_date date := (timezone('Europe/London', now()))::date;
  v_send_count integer;
begin
  update public.generated_emails
  set
    status = 'sending',
    reserved_send_date = v_send_date,
    updated_at = timezone('utc', now())
  where
    id = p_generated_email_id
    and user_id = p_user_id
    and status = 'approved'
    and approved_at is not null;

  if not found then
    raise exception using
      errcode = 'P0001',
      message = 'email_not_approved_or_already_processing';
  end if;

  insert into public.daily_send_counts (user_id, send_date, send_count, updated_at)
  values (p_user_id, v_send_date, 1, timezone('utc', now()))
  on conflict (user_id, send_date)
  do update set
    send_count = public.daily_send_counts.send_count + 1,
    updated_at = timezone('utc', now())
  where public.daily_send_counts.send_count < 5
  returning public.daily_send_counts.send_count into v_send_count;

  if v_send_count is null then
    raise exception using
      errcode = 'P0001',
      message = 'daily_send_limit_reached';
  end if;

  return query select v_send_date, v_send_count;
end;
$$;

create or replace function public.release_daily_send_slot(
  p_user_id uuid,
  p_generated_email_id uuid
)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_send_date date;
begin
  select reserved_send_date
  into v_send_date
  from public.generated_emails
  where
    id = p_generated_email_id
    and user_id = p_user_id
    and status = 'sending'
  for update;

  if v_send_date is null then
    return false;
  end if;

  update public.generated_emails
  set
    status = 'approved',
    reserved_send_date = null,
    updated_at = timezone('utc', now())
  where
    id = p_generated_email_id
    and user_id = p_user_id
    and status = 'sending';

  update public.daily_send_counts
  set
    send_count = greatest(send_count - 1, 0),
    updated_at = timezone('utc', now())
  where
    user_id = p_user_id
    and send_date = v_send_date;

  return true;
end;
$$;

create or replace function public.finalize_sent_email(
  p_user_id uuid,
  p_generated_email_id uuid,
  p_gmail_message_id text
)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_sent_email_id uuid;
  v_prospect_id uuid;
  v_recipient_email text;
  v_subject text;
  v_body text;
begin
  select
    generated_emails.prospect_id,
    prospects.email,
    generated_emails.subject,
    generated_emails.body
  into
    v_prospect_id,
    v_recipient_email,
    v_subject,
    v_body
  from public.generated_emails
  join public.prospects
    on prospects.id = generated_emails.prospect_id
    and prospects.user_id = generated_emails.user_id
  where
    generated_emails.id = p_generated_email_id
    and generated_emails.user_id = p_user_id
    and generated_emails.status = 'sending'
  for update of generated_emails;

  if not found then
    raise exception using
      errcode = 'P0001',
      message = 'email_not_reserved_for_sending';
  end if;

  insert into public.sent_emails (
    user_id,
    prospect_id,
    generated_email_id,
    recipient_email,
    subject,
    body,
    gmail_message_id
  )
  values (
    p_user_id,
    v_prospect_id,
    p_generated_email_id,
    v_recipient_email,
    v_subject,
    v_body,
    p_gmail_message_id
  )
  returning id into v_sent_email_id;

  update public.generated_emails
  set
    status = 'sent',
    reserved_send_date = null,
    sent_at = timezone('utc', now()),
    updated_at = timezone('utc', now())
  where
    id = p_generated_email_id
    and user_id = p_user_id;

  update public.prospects
  set
    status = 'sent',
    updated_at = timezone('utc', now())
  where
    id = v_prospect_id
    and user_id = p_user_id;

  return v_sent_email_id;
end;
$$;

revoke all on function public.reserve_daily_send_slot(uuid, uuid)
  from public, anon, authenticated;
revoke all on function public.release_daily_send_slot(uuid, uuid)
  from public, anon, authenticated;
revoke all on function public.finalize_sent_email(uuid, uuid, text)
  from public, anon, authenticated;

grant execute on function public.reserve_daily_send_slot(uuid, uuid)
  to service_role;
grant execute on function public.release_daily_send_slot(uuid, uuid)
  to service_role;
grant execute on function public.finalize_sent_email(uuid, uuid, text)
  to service_role;
