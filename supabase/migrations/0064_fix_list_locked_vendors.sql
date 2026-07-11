-- Fix list_locked_vendors: `!= any(array)` is true when the value is unequal
-- to ANY element, so diamond users still saw locked vendors. Correct check
-- is NOT (tier = any(array)).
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
         not (caller_tier.current_tier = any(v.tier_eligibility)))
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
