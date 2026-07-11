-- Locked-vendor browse for the tier-upsell section on /account/shop.
-- Returns vendors the caller's current tier CANNOT access (because their
-- tier is not in the vendor's tier_eligibility), so the shop can tease
-- "upgrade to unlock" cards without revealing anything the restricted
-- member isn't entitled to see. Returns name/category/photo only — never
-- hours, pricing, or business details — to avoid accidentally surfacing
-- gated information.
--
-- Returns empty for NULL current_tier (no subscription) and for diamond
-- members (already at the top, no locked vendors exist above them).
create or replace function app.list_locked_vendors()
returns table (id uuid, name text, category text, photo_urls text[], min_tier text)
language sql security definer stable set search_path = public, pg_temp
as $$
  with caller_tier as (
    select current_tier from public.users where id = auth.uid()
  )
  select
    v.id,
    v.name,
    v.category,
    v.photo_urls,
    -- The "minimum required" tier is the lowest tier in tier_eligibility
    -- that would grant access. We derive it by checking each tier in order.
    case
      when 'silver'   = any(v.tier_eligibility) then 'silver'
      when 'gold'     = any(v.tier_eligibility) then 'gold'
      when 'platinum' = any(v.tier_eligibility) then 'platinum'
      else 'diamond'
    end as min_tier
  from public.vendors v, caller_tier
  where v.kyb_status = 'verified'
    and v.suspended_at is null
    and array_length(v.tier_eligibility, 1) > 0
    and (caller_tier.current_tier is null or
         caller_tier.current_tier != any(v.tier_eligibility))
  order by
    case
      when 'silver'   = any(v.tier_eligibility) then 1
      when 'gold'     = any(v.tier_eligibility) then 2
      when 'platinum' = any(v.tier_eligibility) then 3
      else 4
    end,
    v.name
  limit 12;
$$;
revoke all on function app.list_locked_vendors() from public;
grant execute on function app.list_locked_vendors() to authenticated;
