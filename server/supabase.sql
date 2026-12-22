-- MyAstro · server (Supabase, regione UE)
-- Il server non vede mai i dati in chiaro: ogni salvataggio arriva già cifrato dal telefono (AES-GCM).
-- Nessuna tabella è leggibile direttamente: si passa solo dalle funzioni qui sotto.

create schema if not exists privato;
revoke all on schema privato from public, anon, authenticated;

-- segreti del server (mai esposti al telefono)
create table if not exists privato.segreti (nome text primary key, valore text not null);
insert into privato.segreti values
  ('cron', replace(gen_random_uuid()::text || gen_random_uuid()::text, '-', '')),
  ('sale', replace(gen_random_uuid()::text || gen_random_uuid()::text, '-', ''))
on conflict do nothing;

-- freno agli abusi: conta le richieste per impronta (non reversibile) dell'indirizzo, tenuta 2 giorni
create table if not exists privato.limiti (chi bytea not null, giorno date not null, tipo text not null, n int not null default 1, primary key (chi, giorno, tipo));

create or replace function privato.passa(p_tipo text, p_max int) returns boolean
language plpgsql security definer set search_path = '' as $$
declare h json; ip text; v_chi bytea; v int;
begin
  begin h := nullif(current_setting('request.headers', true), '')::json; exception when others then h := null; end;
  if h is null then return true; end if;
  ip := coalesce(nullif(h->>'cf-connecting-ip',''), nullif(h->>'x-real-ip',''), nullif(trim(split_part(coalesce(h->>'x-forwarded-for',''), ',', 1)),''));
  if ip is null then return true; end if;
  v_chi := sha256(convert_to(ip || (select valore from privato.segreti where nome = 'sale'), 'utf8'));
  insert into privato.limiti as l (chi, giorno, tipo, n) values (v_chi, current_date, p_tipo, 1)
    on conflict on constraint limiti_pkey do update set n = l.n + 1 returning l.n into v;
  return v <= p_max;
end $$;

-- salvataggi cifrati: un conto personale oppure un piccolo documento condiviso tra due telefoni ("stanza")
create table if not exists public.ma_salvataggi (
  id text primary key check (id ~ '^[a-f0-9]{32}$'),
  auth bytea not null,
  rev bigint not null default 1,
  dati text not null check (length(dati) between 1 and 200000),
  pub text unique check (pub is null or pub ~ '^[A-Z2-9]{10}$'),
  creato timestamptz not null default now(),
  aggiornato timestamptz not null default now()
);
create index if not exists ma_salvataggi_aggiornato on public.ma_salvataggi (aggiornato);

-- inviti: chi ha invitato chi (codici pubblici, nessun dato personale)
create table if not exists public.ma_inviti (
  invitato text primary key references public.ma_salvataggi(id) on delete cascade,
  invitante text not null check (invitante ~ '^[A-Z2-9]{10}$'),
  creato timestamptz not null default now()
);
create index if not exists ma_inviti_invitante on public.ma_inviti (invitante);

-- notifica del giorno: solo indirizzo di consegna, ora scelta, fuso e lingua
create table if not exists public.ma_push (
  endpoint text primary key check (length(endpoint) < 1200),
  lingua text not null default 'it' check (lingua in ('it','en','de')),
  ora smallint not null check (ora between 0 and 23),
  fuso text not null,
  ultimo date,
  creato timestamptz not null default now()
);
create index if not exists ma_push_ora on public.ma_push (ora);

alter table public.ma_salvataggi enable row level security;
alter table public.ma_inviti enable row level security;
alter table public.ma_push enable row level security;
revoke all on public.ma_salvataggi, public.ma_inviti, public.ma_push from anon, authenticated;

-- ---------- funzioni per il telefono ----------
create or replace function public.ma_salva(p_id text, p_auth text, p_base bigint, p_dati text, p_pub text default null) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare r public.ma_salvataggi; h bytea;
begin
  if p_id is null or p_id !~ '^[a-f0-9]{32}$' or p_auth is null or p_auth !~ '^[a-f0-9]{64}$' or p_dati is null
     or length(p_dati) < 1 or length(p_dati) > 200000 or (p_pub is not null and p_pub !~ '^[A-Z2-9]{10}$') then
    return jsonb_build_object('ok', false, 'err', 'formato');
  end if;
  h := sha256(convert_to(p_auth, 'utf8'));
  select * into r from public.ma_salvataggi where id = p_id for update;
  if not found then
    if not privato.passa('nuovo', 200) then return jsonb_build_object('ok', false, 'err', 'limite'); end if;
    insert into public.ma_salvataggi (id, auth, rev, dati, pub) values (p_id, h, 1, p_dati, p_pub);
    return jsonb_build_object('ok', true, 'rev', 1);
  end if;
  if r.auth <> h then return jsonb_build_object('ok', false, 'err', 'auth'); end if;
  if not privato.passa('scrivi', 20000) then return jsonb_build_object('ok', false, 'err', 'limite'); end if;
  if p_base is null or p_base <> r.rev then
    return jsonb_build_object('ok', false, 'err', 'conflitto', 'rev', r.rev, 'dati', r.dati);
  end if;
  update public.ma_salvataggi set dati = p_dati, rev = r.rev + 1, aggiornato = now(), pub = coalesce(r.pub, p_pub) where id = p_id;
  return jsonb_build_object('ok', true, 'rev', r.rev + 1);
end $$;

create or replace function public.ma_carica(p_id text, p_auth text) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare r public.ma_salvataggi;
begin
  if p_id is null or p_auth is null or p_id !~ '^[a-f0-9]{32}$' or p_auth !~ '^[a-f0-9]{64}$' then return jsonb_build_object('ok', false, 'err', 'formato'); end if;
  if not privato.passa('leggi', 20000) then return jsonb_build_object('ok', false, 'err', 'limite'); end if;
  select * into r from public.ma_salvataggi where id = p_id;
  if not found then return jsonb_build_object('ok', false, 'err', 'assente'); end if;
  if r.auth <> sha256(convert_to(p_auth, 'utf8')) then return jsonb_build_object('ok', false, 'err', 'auth'); end if;
  return jsonb_build_object('ok', true, 'rev', r.rev, 'dati', r.dati, 'aggiornato', r.aggiornato);
end $$;

create or replace function public.ma_elimina(p_id text, p_auth text) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare n int;
begin
  if p_id is null or p_auth is null or p_id !~ '^[a-f0-9]{32}$' or p_auth !~ '^[a-f0-9]{64}$' then return jsonb_build_object('ok', false, 'err', 'formato'); end if;
  delete from public.ma_salvataggi where id = p_id and auth = sha256(convert_to(p_auth, 'utf8'));
  get diagnostics n = row_count;
  return jsonb_build_object('ok', true, 'tolti', n);
end $$;

-- invito: l'invitato dichiara il codice di chi lo ha invitato (una volta sola, mai sé stesso)
create or replace function public.ma_invito(p_id text, p_auth text, p_codice text) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare r public.ma_salvataggi;
begin
  if p_id is null or p_auth is null or p_codice is null or p_id !~ '^[a-f0-9]{32}$' or p_auth !~ '^[a-f0-9]{64}$' or p_codice !~ '^[A-Z2-9]{10}$' then
    return jsonb_build_object('ok', false, 'err', 'formato');
  end if;
  if not privato.passa('invito', 40) then return jsonb_build_object('ok', false, 'err', 'limite'); end if;
  select * into r from public.ma_salvataggi where id = p_id;
  if not found or r.auth <> sha256(convert_to(p_auth, 'utf8')) then return jsonb_build_object('ok', false, 'err', 'auth'); end if;
  if r.pub = p_codice then return jsonb_build_object('ok', false, 'err', 'stesso'); end if;
  if not exists (select 1 from public.ma_salvataggi where pub = p_codice) then return jsonb_build_object('ok', false, 'err', 'assente'); end if;
  if exists (select 1 from public.ma_inviti where invitato = p_id) then return jsonb_build_object('ok', false, 'err', 'gia'); end if;
  insert into public.ma_inviti (invitato, invitante) values (p_id, p_codice);
  return jsonb_build_object('ok', true);
end $$;

create or replace function public.ma_inviti(p_id text, p_auth text) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare r public.ma_salvataggi;
begin
  if p_id is null or p_auth is null or p_id !~ '^[a-f0-9]{32}$' or p_auth !~ '^[a-f0-9]{64}$' then return jsonb_build_object('ok', false, 'err', 'formato'); end if;
  if not privato.passa('leggi', 20000) then return jsonb_build_object('ok', false, 'err', 'limite'); end if;
  select * into r from public.ma_salvataggi where id = p_id;
  if not found or r.auth <> sha256(convert_to(p_auth, 'utf8')) then return jsonb_build_object('ok', false, 'err', 'auth'); end if;
  return jsonb_build_object('ok', true,
    'n', (select count(*) from public.ma_inviti where invitante = r.pub),
    'da', (select invitante from public.ma_inviti where invitato = p_id));
end $$;

create or replace function public.ma_push_iscrivi(p_endpoint text, p_lingua text, p_ora int, p_fuso text) returns jsonb
language plpgsql security definer set search_path = '' as $$
begin
  if p_endpoint is null or length(p_endpoint) > 1100
     or p_endpoint !~ '^https://(fcm\.googleapis\.com|updates\.push\.services\.mozilla\.com|[a-z0-9-]+\.push\.services\.mozilla\.com|[a-z0-9.-]+\.push\.apple\.com|[a-z0-9.-]+\.notify\.windows\.com)/'
     or p_lingua not in ('it','en','de') or p_ora is null or p_ora < 0 or p_ora > 23
     or not exists (select 1 from pg_catalog.pg_timezone_names where name = p_fuso) then
    return jsonb_build_object('ok', false, 'err', 'formato');
  end if;
  if not privato.passa('push', 200) then return jsonb_build_object('ok', false, 'err', 'limite'); end if;
  insert into public.ma_push as p (endpoint, lingua, ora, fuso) values (p_endpoint, p_lingua, p_ora, p_fuso)
    on conflict (endpoint) do update set lingua = excluded.lingua, ora = excluded.ora, fuso = excluded.fuso;
  return jsonb_build_object('ok', true);
end $$;

create or replace function public.ma_push_togli(p_endpoint text) returns jsonb
language plpgsql security definer set search_path = '' as $$
begin
  delete from public.ma_push where endpoint = p_endpoint;
  return jsonb_build_object('ok', true);
end $$;

-- ---------- funzioni riservate al server (funzione ma-avviso) ----------
create or replace function public.ma_srv_segreti() returns jsonb
language sql security definer set search_path = '' as $$ select coalesce(jsonb_object_agg(nome, valore), '{}'::jsonb) from privato.segreti $$;

create or replace function public.ma_srv_segreto(p_nome text, p_valore text) returns text
language plpgsql security definer set search_path = '' as $$
declare v text;
begin
  insert into privato.segreti (nome, valore) values (p_nome, p_valore) on conflict do nothing;
  select valore into v from privato.segreti where nome = p_nome;
  return v;
end $$;

-- chi deve ricevere la notifica in quest'ora (ora locale di ciascuno); segna subito il giorno per non ripetere
create or replace function public.ma_srv_dovuti(p_max int default 5000) returns setof text
language sql security definer set search_path = '' as $$
  update public.ma_push p set ultimo = (now() at time zone p.fuso)::date
   where p.endpoint in (
     select q.endpoint from public.ma_push q
      where q.ora = extract(hour from (now() at time zone q.fuso))::int
        and (q.ultimo is null or q.ultimo < (now() at time zone q.fuso)::date)
      limit p_max for update skip locked)
  returning p.endpoint $$;

create or replace function public.ma_srv_via(p_endpoints text[]) returns int
language plpgsql security definer set search_path = '' as $$
declare n int;
begin delete from public.ma_push where endpoint = any(p_endpoints); get diagnostics n = row_count; return n; end $$;

create or replace function public.ma_srv_ha(p_endpoint text) returns boolean
language sql security definer set search_path = '' as $$ select exists (select 1 from public.ma_push where endpoint = p_endpoint) $$;

-- pulizia: salvataggi fermi da 24 mesi, contatori vecchi
create or replace function privato.pulizia() returns void
language plpgsql security definer set search_path = '' as $$
begin
  delete from public.ma_salvataggi where aggiornato < now() - interval '24 months';
  delete from privato.limiti where giorno < current_date - 2;
end $$;

revoke execute on all functions in schema privato from public, anon, authenticated;
revoke execute on function public.ma_salva(text,text,bigint,text,text), public.ma_carica(text,text), public.ma_elimina(text,text),
  public.ma_invito(text,text,text), public.ma_inviti(text,text), public.ma_push_iscrivi(text,text,int,text), public.ma_push_togli(text),
  public.ma_srv_segreti(), public.ma_srv_segreto(text,text), public.ma_srv_dovuti(int), public.ma_srv_via(text[]), public.ma_srv_ha(text) from public, anon, authenticated;
grant execute on function public.ma_salva(text,text,bigint,text,text), public.ma_carica(text,text), public.ma_elimina(text,text),
  public.ma_invito(text,text,text), public.ma_inviti(text,text), public.ma_push_iscrivi(text,text,int,text), public.ma_push_togli(text) to anon, authenticated;
grant execute on function public.ma_srv_segreti(), public.ma_srv_segreto(text,text), public.ma_srv_dovuti(int), public.ma_srv_via(text[]), public.ma_srv_ha(text) to service_role;

-- ===== orari (migrazione "myastro_orari") =====
-- ogni ora la funzione ma-avviso manda i richiami del giorno; di notte la pulizia
create extension if not exists pg_cron with schema pg_catalog;
create extension if not exists pg_net with schema extensions;

create or replace function privato.suona() returns bigint
language sql security definer set search_path = '' as $$
  select net.http_post(
    url := 'https://jqrczhdheyvuacgogjvo.supabase.co/functions/v1/ma-avviso',
    headers := jsonb_build_object('Content-Type', 'application/json', 'x-ma-cron', (select valore from privato.segreti where nome = 'cron')),
    body := '{}'::jsonb,
    timeout_milliseconds := 120000) $$;
revoke execute on function privato.suona() from public, anon, authenticated;

select cron.schedule('ma-avviso-ogni-ora', '1 * * * *', 'select privato.suona()');
select cron.schedule('ma-pulizia', '40 3 * * *', 'select privato.pulizia(); delete from cron.job_run_details where end_time < now() - interval ''7 days''');
