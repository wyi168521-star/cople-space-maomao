create function public.love_database_health()
returns boolean
language sql
stable
security invoker
set search_path = ''
as $$
  select true;
$$;

revoke all on function public.love_database_health() from public, anon, authenticated, service_role;
grant execute on function public.love_database_health() to anon;
