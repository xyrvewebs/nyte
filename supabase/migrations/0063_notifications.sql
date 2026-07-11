-- Unified notification / activity feed.
-- Written exclusively by SECURITY DEFINER triggers and RPCs.
-- Clients can only READ their own rows and call the two mark-read helpers.

create table public.notifications (
  id          uuid        primary key default gen_random_uuid(),
  user_id     uuid        not null references public.users (id) on delete cascade,
  type        text        not null,      -- 'order_status', 'nytecoin_earned', 'nytecoin_redeemed', 'subscription_changed', 'gift_created', 'gift_claimed', 'gift_declined'
  title       text        not null,
  body        text,
  href        text,                      -- optional relative URL
  read_at     timestamptz,
  created_at  timestamptz not null default now()
);

create index notifications_user_id_created_idx on public.notifications (user_id, created_at desc);

alter table public.notifications enable row level security;

create policy "notifications_select_own" on public.notifications
  for select using (user_id = auth.uid());

-- Clients never write directly.
revoke insert, update, delete on public.notifications from authenticated, anon;

-- ── Mark-read helpers (SECURITY DEFINER so the revoke above is bypassed) ──────

create or replace function app.mark_notification_read(p_notification_id uuid)
returns void language sql security definer set search_path = public, pg_temp as $$
  update public.notifications
  set    read_at = now()
  where  id      = p_notification_id
    and  user_id = auth.uid()
    and  read_at is null;
$$;
revoke all on function app.mark_notification_read(uuid) from public;
grant execute on function app.mark_notification_read(uuid) to authenticated;

create or replace function app.mark_all_notifications_read()
returns void language sql security definer set search_path = public, pg_temp as $$
  update public.notifications
  set    read_at = now()
  where  user_id = auth.uid()
    and  read_at is null;
$$;
revoke all on function app.mark_all_notifications_read() from public;
grant execute on function app.mark_all_notifications_read() to authenticated;

-- ── Internal insert helper called by triggers ─────────────────────────────────

create or replace function app.create_notification(
  p_user_id uuid,
  p_type    text,
  p_title   text,
  p_body    text,
  p_href    text
)
returns void language sql security definer set search_path = public, pg_temp as $$
  insert into public.notifications (user_id, type, title, body, href)
  values (p_user_id, p_type, p_title, p_body, p_href);
$$;
revoke all on function app.create_notification(uuid, text, text, text, text) from public;
-- Only called internally; no grant to authenticated.

-- ── Trigger: order events ─────────────────────────────────────────────────────

create or replace function app.notify_order_event()
returns trigger language plpgsql security definer set search_path = public, pg_temp as $$
declare
  v_title text;
  v_body  text;
begin
  if TG_OP = 'INSERT' then
    v_title := 'Order placed';
    v_body  := 'Your order is being processed.';
  elsif NEW.status = 'paid' and (OLD.status is null or OLD.status != 'paid') then
    v_title := 'Payment confirmed';
    v_body  := 'We''ve received your payment.';
  elsif NEW.status = 'preparing' and OLD.status != 'preparing' then
    v_title := 'Order being prepared';
    v_body  := 'The vendor is preparing your order.';
  elsif NEW.status = 'ready' and OLD.status != 'ready' then
    v_title := 'Order ready for pickup';
    v_body  := 'Show this notification at the venue.';
  elsif NEW.status = 'fulfilled' and OLD.status != 'fulfilled' then
    v_title := 'Order complete';
    v_body  := 'Thanks for using NYTE.';
  elsif NEW.status = 'canceled' and (OLD.status is null or OLD.status != 'canceled') then
    v_title := 'Order canceled';
    v_body  := null;
  else
    return NEW;
  end if;

  perform app.create_notification(
    NEW.user_id,
    'order_status',
    v_title,
    v_body,
    '/account/orders/' || NEW.id
  );

  return NEW;
end;
$$;

create trigger trg_notify_order_insert
  after insert on public.orders
  for each row execute function app.notify_order_event();

create trigger trg_notify_order_update
  after update of status on public.orders
  for each row execute function app.notify_order_event();

-- ── Trigger: NYTECoin ledger ──────────────────────────────────────────────────

create or replace function app.notify_nytecoin_event()
returns trigger language plpgsql security definer set search_path = public, pg_temp as $$
declare
  v_title text;
  v_body  text;
  v_href  text;
begin
  if NEW.amount > 0 then
    v_title := '+' || NEW.amount || ' NYTECoin earned';
    v_body  := 'Your balance is now ' || NEW.balance_after || ' NC.';
    v_href  := '/account/rewards';
  else
    v_title := abs(NEW.amount) || ' NYTECoin redeemed';
    v_body  := 'Remaining balance: ' || NEW.balance_after || ' NC.';
    v_href  := '/account/rewards';
  end if;

  perform app.create_notification(NEW.user_id, 'nytecoin', v_title, v_body, v_href);
  return NEW;
end;
$$;

create trigger trg_notify_nytecoin
  after insert on public.nytecoin_ledger
  for each row execute function app.notify_nytecoin_event();

-- ── Trigger: gift events ──────────────────────────────────────────────────────

create or replace function app.notify_gift_event()
returns trigger language plpgsql security definer set search_path = public, pg_temp as $$
begin
  if TG_OP = 'INSERT' then
    perform app.create_notification(
      NEW.organizer_id,
      'gift_created',
      'Gift created',
      'Share the link so friends can contribute.',
      '/g/' || NEW.id
    );

  elsif TG_OP = 'UPDATE' then
    if NEW.status = 'claimed' and OLD.status != 'claimed' then
      perform app.create_notification(
        NEW.organizer_id,
        'gift_claimed',
        'Gift was claimed!',
        coalesce(NEW.recipient_name, 'The recipient') || ' picked up the gift.',
        '/g/' || NEW.id
      );
    elsif NEW.status = 'declined' and OLD.status != 'declined' then
      perform app.create_notification(
        NEW.organizer_id,
        'gift_declined',
        'Gift was declined',
        coalesce(NEW.recipient_name, 'The recipient') || ' declined the gift.',
        '/g/' || NEW.id
      );
    end if;
  end if;

  return NEW;
end;
$$;

create trigger trg_notify_gift_insert
  after insert on public.gifts
  for each row execute function app.notify_gift_event();

create trigger trg_notify_gift_update
  after update of status on public.gifts
  for each row execute function app.notify_gift_event();
