-- Supabase's automatic-RLS helper is invoked by an internal event trigger; it
-- is not part of OG's browser-facing API.  A fresh Supabase project grants
-- EXECUTE to PUBLIC by default, so revoke that surface explicitly.
revoke execute on function public.rls_auto_enable() from public, anon, authenticated;
