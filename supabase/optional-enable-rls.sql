-- =====================================================================
-- OPTIONAL hardening for Supabase. Not part of the Prisma migrations.
--
-- Why: Supabase publishes every table in the `public` schema through its
-- own REST API. With "Row Level Security" OFF, anyone who has your project
-- URL + the public "anon" key could read or change rows (including the
-- User table with password hashes). The website itself never uses that
-- API, so turning RLS ON (with no policies) closes it, and costs nothing:
-- Prisma connects with a role that bypasses RLS.
--
-- !! CHECK FIRST (SQL Editor). Find the user name inside your DATABASE_URL
--    (postgresql://USER:password@host/...). For the Supabase pooler it looks
--    like  postgres.abcdefgh  -> the role is the part before the dot: postgres.
--    Then run:
--        select rolname, rolsuper, rolbypassrls from pg_roles where rolname = 'postgres';
--    Go ahead only if rolbypassrls (or rolsuper) is TRUE for that role.
--    If it is FALSE, do NOT run this file: every query would return nothing.
--
-- Undo any time:  alter table "<Table>" disable row level security;
-- Safe to run twice. Run it again after adding new tables.
-- =====================================================================
do $$
declare t text;
begin
  for t in
    select tablename from pg_tables
    where schemaname = 'public' and tablename <> '_prisma_migrations'
  loop
    execute format('alter table public.%I enable row level security', t);
  end loop;
end $$;

-- Check: every row should say rls_on = true
select tablename, rowsecurity as rls_on from pg_tables where schemaname = 'public' order by tablename;
