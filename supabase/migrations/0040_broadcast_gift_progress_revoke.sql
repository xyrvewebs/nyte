-- 0038 created this trigger function without revoking the default PUBLIC
-- EXECUTE grant, unlike every other app schema function. It's harmless in
-- practice (Postgres refuses to call trigger functions outside trigger
-- context), but there's no reason to leave it directly callable.
revoke all on function app.broadcast_gift_progress() from public, anon, authenticated;
