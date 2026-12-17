-- Pégalo en Supabase > SQL Editor > Run
create table if not exists public.comentarios (
  id bigint generated always as identity primary key,
  creado timestamptz not null default now(),
  proyecto text not null check (proyecto in ('camaras','timbre','matriculas','alexa','echo','coche','espejo','arcade','vpn','marco','esp32','riego')),
  nombre text not null check (char_length(btrim(nombre)) between 1 and 40),
  texto text not null check (char_length(btrim(texto)) between 2 and 600),
  montado boolean not null default false,
  aprobado boolean not null default false
);
create index if not exists comentarios_proyecto on public.comentarios (proyecto, creado desc);
alter table public.comentarios enable row level security;
revoke all on public.comentarios from anon, authenticated;
-- Quien visita la web solo lee los aprobados y solo puede enviar comentarios sin aprobar.
grant select (id, creado, proyecto, nombre, texto, montado, aprobado) on public.comentarios to anon;
grant insert (proyecto, nombre, texto, montado) on public.comentarios to anon;
drop policy if exists "leer aprobados" on public.comentarios;
create policy "leer aprobados" on public.comentarios for select to anon using (aprobado);
drop policy if exists "enviar" on public.comentarios;
create policy "enviar" on public.comentarios for insert to anon with check (aprobado = false);
