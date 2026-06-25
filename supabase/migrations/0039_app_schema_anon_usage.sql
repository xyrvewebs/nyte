-- app.get_public_gift is the public/guest-facing read path for /g/[id];
-- 0029 granted USAGE on the app schema to authenticated/service_role only,
-- which blocks anon even though the function itself was granted EXECUTE.
grant usage on schema app to anon;
