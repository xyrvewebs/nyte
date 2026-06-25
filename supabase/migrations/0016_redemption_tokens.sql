create table public.redemption_tokens (
  id uuid primary key default gen_random_uuid(),
  gift_id uuid not null references public.gifts (id) on delete cascade,
  token text not null unique,
  expires_at timestamptz not null,
  used_at timestamptz,
  created_at timestamptz not null default now()
);

create index redemption_tokens_gift_id_idx on public.redemption_tokens (gift_id);

alter table public.redemption_tokens enable row level security;

create policy "redemption_tokens_select_participant" on public.redemption_tokens
  for select using (
    exists (
      select 1 from public.gifts g
      where g.id = redemption_tokens.gift_id
        and (g.organizer_id = auth.uid() or g.recipient_id = auth.uid())
    )
  );

-- No client write policy: tokens are minted (QR generation) and marked used
-- (vendor-scan redemption) only by service_role Edge Functions.
