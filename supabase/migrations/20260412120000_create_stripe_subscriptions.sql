-- Applied via Supabase; keep in sync with remote.
-- stripe_subscriptions: synced from Stripe webhooks (service role). Users read own rows via RLS.

create table if not exists public.stripe_subscriptions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  stripe_customer_id text,
  stripe_subscription_id text not null unique,
  status text not null,
  stripe_price_id text,
  current_period_end timestamptz,
  cancel_at_period_end boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists stripe_subscriptions_user_id_idx
  on public.stripe_subscriptions (user_id);

create index if not exists stripe_subscriptions_status_idx
  on public.stripe_subscriptions (status);

comment on table public.stripe_subscriptions is 'Stripe subscription rows; written by webhooks (service role), read by authenticated users.';

create or replace function public.handle_stripe_subscriptions_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists stripe_subscriptions_set_updated_at on public.stripe_subscriptions;
create trigger stripe_subscriptions_set_updated_at
  before update on public.stripe_subscriptions
  for each row
  execute function public.handle_stripe_subscriptions_updated_at();

alter table public.stripe_subscriptions enable row level security;

drop policy if exists "stripe_subscriptions_select_own" on public.stripe_subscriptions;
create policy "stripe_subscriptions_select_own"
  on public.stripe_subscriptions
  for select
  to authenticated
  using (auth.uid() = user_id);
