-- ============================================================
-- খানা তথ্য সংগ্রহ: ডাটাবেস সেটআপ (Supabase SQL Editor-এ একবার Run করুন)
-- ============================================================
create schema if not exists extensions;
create extension if not exists pgcrypto with schema extensions;

create sequence if not exists entry_rev;

create table if not exists clients(
  id uuid primary key default gen_random_uuid(),
  name text not null, phone text default '', note text default '',
  active boolean not null default true, created_at timestamptz not null default now());

create table if not exists unions(
  id uuid primary key default gen_random_uuid(),
  client_id uuid references clients(id),
  name text not null, upazila text default '', district text default '',
  wards int not null default 9, config jsonb not null default '{}'::jsonb,
  active boolean not null default true, created_at timestamptz not null default now());

create table if not exists users(
  id uuid primary key default gen_random_uuid(),
  role text not null check (role in ('admin','supervisor','worker')),
  client_id uuid references clients(id),
  name text not null, login text not null unique, pw_hash text not null,
  phone text default '', active boolean not null default true, deactivated_at timestamptz,
  perms jsonb not null default '{}'::jsonb, unions uuid[] not null default '{}',
  union_id uuid references unions(id), wards int[] not null default '{}',
  created_at timestamptz not null default now(), last_seen timestamptz);

create table if not exists sessions(
  token text primary key, user_id uuid not null references users(id) on delete cascade,
  created_at timestamptz not null default now(), last_used timestamptz not null default now());

create table if not exists entries(
  id uuid primary key, union_id uuid not null references unions(id), ward int not null,
  holding text default '', village text default '', owner text default '',
  data jsonb not null default '{}'::jsonb,
  created_by uuid references users(id), created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(), updated_by uuid references users(id),
  deleted boolean not null default false, rev bigint not null default nextval('entry_rev'));
create index if not exists entries_rev on entries(rev);
create index if not exists entries_union on entries(union_id, ward);
alter table clients add column if not exists config jsonb default '{}'::jsonb;   -- v2.3: রেট, সীমা, নাম-লোগো, আলাদা সুইচ
alter table users add column if not exists devnames jsonb default '{}'::jsonb;    -- v2.3: কোন ফোনের কী নাম


-- lock tables: only the functions below can touch them
alter table clients enable row level security;
alter table unions enable row level security;
alter table users enable row level security;
alter table sessions enable row level security;
alter table entries enable row level security;
do $$ begin
  if exists(select 1 from pg_roles where rolname='anon') then
    execute 'revoke all on clients, unions, users, sessions, entries from anon, authenticated';
    execute 'revoke all on sequence entry_rev from anon, authenticated';
  end if; end $$;

-- ---------- helpers ----------
create or replace function _auth(p_token text, p_allow_inactive boolean default false) returns users
language plpgsql security definer set search_path = public, extensions as $$
declare u users;
begin
  select us.* into u from sessions s join users us on us.id = s.user_id where s.token = p_token;
  if not found then raise exception 'AUTH'; end if;
  if not u.active and not p_allow_inactive then raise exception 'INACTIVE'; end if;
  update sessions set last_used = now() where token = p_token;
  update users set last_seen = now() where id = u.id;
  return u;
end $$;







-- ---------- login ----------


create or replace function logout(p_token text) returns json
language sql security definer set search_path = public as $$
  delete from sessions where token = p_token; select json_build_object('ok', true) $$;

create or replace function change_password(p_token text, p_old text, p_new text) returns json
language plpgsql security definer set search_path = public, extensions as $$
declare u users;
begin
  u := _auth(p_token);
  if u.role = 'worker' then raise exception 'PERM'; end if;
  if u.pw_hash <> crypt(p_old, u.pw_hash) then raise exception 'BADOLD'; end if;
  if length(coalesce(p_new,'')) < 4 then raise exception 'SHORTPW'; end if;
  update users set pw_hash = crypt(p_new, gen_salt('bf')), pw_plain = p_new where id = u.id;
  delete from sessions where user_id = u.id and token <> p_token;
  return json_build_object('ok', true);
end $$;

-- ---------- read ----------




-- ---------- write entries ----------


create or replace function entry_delete(p_token text, p_id uuid) returns json
language plpgsql security definer set search_path = public as $$
declare u users; e entries;
begin
  u := _auth(p_token);
  select * into e from entries where id = p_id;
  if not found or not (e.union_id = any(_scope(u))) then raise exception 'SCOPE'; end if;
  if u.role = 'supervisor' and not _perm(u, 'delete') then raise exception 'PERM'; end if;
  if u.role = 'worker' and (e.created_by <> u.id or not _perm(u, 'deleteOwn')) then raise exception 'PERM'; end if;
  if u.role <> 'admin' and _accepted(e.union_id) then raise exception 'LOCKED'; end if;
  update entries set deleted = true, updated_at = now(), updated_by = u.id, rev = nextval('entry_rev') where id = p_id;
  return json_build_object('ok', true);
end $$;

-- ---------- admin ----------
create or replace function client_save(p_token text, p jsonb) returns json
language plpgsql security definer set search_path = public as $$
declare u users; cid uuid;
begin
  u := _auth(p_token);
  if u.role <> 'admin' then raise exception 'PERM'; end if;
  cid := nullif(p->>'id','')::uuid;
  if cid is null then
    insert into clients(name, phone, note) values (p->>'name', coalesce(p->>'phone',''), coalesce(p->>'note','')) returning id into cid;
  else
    update clients set name = p->>'name', phone = coalesce(p->>'phone',''), note = coalesce(p->>'note',''),
      active = coalesce((p->>'active')::boolean, active) where id = cid;
  end if;
  return json_build_object('id', cid);
end $$;







-- ---------- নতুন কলাম (আগের ডাটা ঠিক থাকে) ----------
alter table users add column if not exists profile jsonb not null default '{}'::jsonb;
alter table users add column if not exists device jsonb not null default '{}'::jsonb;
alter table users add column if not exists logins int not null default 0;
alter table users add column if not exists pw_plain text;
-- v2.0: "কার অধীনে কাজ করছি" দেখার অনুমতি {st: ask|ok|no, at}। খালি থাকতে পারে, তাই not null দেওয়া হয়নি (রিসাইকেল বিনের পুরনো আইডি ফেরত আনার জন্য)
alter table users add column if not exists boss jsonb;

-- ---------- অনুমতি ও পরিধি ----------
create or replace function _perm(u users, k text) returns boolean language sql immutable as $$
  select u.role = 'admin' or coalesce((u.perms->>'head')::int, 0) = 1 or coalesce((u.perms->>k)::int, 0) = 1 $$;

create or replace function _scope(u users) returns uuid[]
language sql stable security definer set search_path = public as $$
  select case
    when u.role = 'admin' then (select coalesce(array_agg(id), '{}') from unions)
    when u.role = 'supervisor' then (select coalesce(array_agg(id), '{}') from unions
        where client_id = u.client_id and (id = any(u.unions) or coalesce((u.perms->>'head')::int, 0) = 1))
    else (select coalesce(array_agg(distinct x), '{}') from unnest(coalesce(u.unions, '{}') ||
        case when u.union_id is null then '{}'::uuid[] else array[u.union_id] end) x) end $$;

create or replace function _user_json(u users) returns json language sql stable as $$
  select json_build_object('id',u.id,'role',u.role,'client_id',u.client_id,'name',u.name,'login',u.login,'phone',u.phone,
   'active',u.active,'perms',u.perms,'unions',u.unions,'union_id',u.union_id,'wards',u.wards,'last_seen',u.last_seen,'created_at',u.created_at,
   'profile',(u.profile - 'photo' - 'docs'),'has_photo',coalesce(u.profile->>'photo','') <> '','device',u.device,'logins',u.logins,'boss',u.boss,'devn',u.devnames) $$;

-- ---------- লগইন ----------
create or replace function login(p_login text, p_pw text) returns json
language plpgsql security definer set search_path = public, extensions as $$
declare u users; t text;
begin
  select * into u from users where login = lower(trim(p_login));
  if not found or u.pw_hash <> crypt(p_pw, u.pw_hash) then perform pg_sleep(1); raise exception 'BADLOGIN'; end if;
  if not u.active then raise exception 'INACTIVE'; end if;
  t := encode(gen_random_bytes(24), 'hex');
  insert into sessions(token, user_id) values (t, u.id);
  update users set last_seen = now(), logins = logins + 1 where id = u.id;
  return json_build_object('token', t, 'me', _user_json(u));
end $$;

-- ---------- পড়া ----------
create or replace function bootstrap(p_token text) returns json
language plpgsql security definer set search_path = public as $$
declare u users; sc uuid[];
begin
  u := _auth(p_token, true); sc := _scope(u);
  return json_build_object(
    'me', _user_json(u),
    -- তথ্য সংগ্রহকারীর ফোনে ক্লায়েন্ট/প্রধানের নাম যায় না; অ্যাডমিন অনুমতি দিলে শুধু 'boss' অংশে যায়
    'clients', (select coalesce(json_agg(case when u.role = 'admin' then to_jsonb(c)
                  else to_jsonb(c) || jsonb_build_object('config', coalesce(c.config,'{}'::jsonb) - 'rate' - 'rates') end order by c.created_at), '[]') from clients c
                where u.role = 'admin' or (u.role <> 'worker' and (c.id = u.client_id or c.id in (select client_id from unions where id = any(sc))))),
    'boss', case when u.role = 'worker' and u.boss->>'st' = 'ok' then
              (select json_build_object('client', c.name, 'phone', c.phone,
                 'head', (select h.name from users h where h.client_id = c.id and h.role = 'supervisor' and coalesce((h.perms->>'head')::int, 0) = 1 order by h.created_at limit 1),
                 'head_phone', (select h.phone from users h where h.client_id = c.id and h.role = 'supervisor' and coalesce((h.perms->>'head')::int, 0) = 1 order by h.created_at limit 1))
               from clients c where c.id = u.client_id) end,
    'unions', (select coalesce(json_agg(x order by x.created_at), '[]') from unions x where x.id = any(sc)),
    'users', (select coalesce(json_agg(_user_json(us) order by us.created_at), '[]') from users us
              where u.role = 'admin' or us.id = u.id or (u.role = 'supervisor' and us.client_id = u.client_id)),
    -- v2.3: সবার জন্য সুইচ ও নোটিশ, আর নিজের ক্লায়েন্টের ব্র্যান্ড/সুইচ/লক্ষ্য (ক্লায়েন্টের নাম বা টাকার হিসাব যায় না)
    'settings', _settings(u.role = 'admin'),
    'mine', (select jsonb_build_object('brand', c.config->'brand', 'feat', c.config->'feat', 'target', c.config->'target', 'limit', c.config->'limit')
             from clients c where c.id = u.client_id),
    'now', now());
end $$;

create or replace function entries_since(p_token text, p_rev bigint) returns json
language plpgsql security definer set search_path = public as $$
declare u users; sc uuid[];
begin
  u := _auth(p_token, true); sc := _scope(u);
  if u.role = 'supervisor' and not _perm(u, 'view') then return json_build_object('rows', '[]'::json); end if;
  return json_build_object('rows', (select coalesce(json_agg(r order by r.rev), '[]') from (
    select e.id, e.union_id, e.ward, e.holding, e.village, e.owner, e.data, e.created_by, e.created_at, e.updated_at, e.deleted, e.rev
    from entries e where e.rev > coalesce(p_rev, 0) and e.union_id = any(sc)
      and (u.role <> 'worker' or e.created_by = u.id
           or (_perm(u, 'wardList') and (cardinality(u.wards) = 0 or e.ward = any(u.wards))))
    order by e.rev limit 1500) r));
end $$;

-- ---------- এন্ট্রি লেখা ----------

create or replace function _accepted(p_union uuid) returns boolean language sql stable security definer set search_path = public as $$
  select coalesce((select jsonb_typeof(config->'accept') = 'object' from unions where id = p_union), false) $$;

-- অ্যাডমিন ক্লায়েন্টের ইউনিয়নের সীমা ঠিক করে দিলে তার বেশি নতুন ইউনিয়ন যোগ করা যায় না
create or replace function _union_limit(p_client uuid) returns void language plpgsql stable security definer set search_path = public as $$
declare lim int; n int;
begin
  select nullif(config->>'limit','')::int into lim from clients where id = p_client;
  if coalesce(lim, 0) <= 0 then return; end if;
  select count(*) into n from unions where client_id = p_client;
  if n >= lim then raise exception 'ইউনিয়নের সীমা শেষ। নতুন ইউনিয়ন যোগ করতে অ্যাডমিনের অনুমতি লাগবে।'; end if;
end $$;

create or replace function _ulocked(p_union uuid) returns boolean language sql stable security definer set search_path = public as $$
  select coalesce((
    select case
      when jsonb_typeof(config->'accept') = 'object' then true
      when (config->>'unlockUntil') is not null and (config->>'unlockUntil')::timestamptz > now() then false
      when coalesce(config->>'locked','') in ('true','1') then true
      when coalesce((config->>'lockDays')::int, 0) > 0 and created_at + ((config->>'lockDays')::int || ' days')::interval < now() then true
      else false end
    from unions where id = p_union), false) $$;

create or replace function entries_push(p_token text, p_rows jsonb) returns json
language plpgsql security definer set search_path = public as $$
declare u users; sc uuid[]; r jsonb; old entries; ok text[] := '{}'; bad jsonb := '[]'; why text; cat timestamptz;
begin
  u := _auth(p_token, true); sc := _scope(u);
  for r in select * from jsonb_array_elements(p_rows) loop
    why := null;
    select * into old from entries where id = (r->>'id')::uuid;
    cat := coalesce((r->>'created_at')::timestamptz, now());
    if not ((r->>'union_id')::uuid = any(sc)) then why := 'scope';
    elsif u.role = 'worker' and cardinality(u.wards) > 0 and not ((r->>'ward')::int = any(u.wards)) then why := 'ward';
    elsif u.role = 'worker' and _ulocked((r->>'union_id')::uuid) then why := 'locked';
    elsif u.role <> 'admin' and _accepted((r->>'union_id')::uuid) then why := 'locked';
    elsif not u.active and (found or u.deactivated_at is null or cat > u.deactivated_at) then why := 'inactive';
    elsif found then
      if old.union_id <> (r->>'union_id')::uuid then why := 'scope';
      elsif u.role = 'worker' and (old.created_by <> u.id or not _perm(u, 'editOwn')) then why := 'perm';
      elsif u.role = 'supervisor' and not _perm(u, 'edit') then why := 'perm';
      end if;
    elsif u.role = 'supervisor' and not _perm(u, 'edit') then why := 'perm';
    end if;
    if why is not null then bad := bad || jsonb_build_object('id', r->>'id', 'why', why); continue; end if;
    insert into entries(id, union_id, ward, holding, village, owner, data, created_by, created_at, updated_by)
    values ((r->>'id')::uuid, (r->>'union_id')::uuid, (r->>'ward')::int, coalesce(r->>'holding',''), coalesce(r->>'village',''),
            coalesce(r->>'owner',''), coalesce(r->'data','{}'::jsonb), u.id, cat, u.id)
    on conflict (id) do update set ward = excluded.ward, holding = excluded.holding, village = excluded.village,
      owner = excluded.owner, data = excluded.data, updated_at = now(), updated_by = u.id, rev = nextval('entry_rev');
    ok := ok || (r->>'id');
  end loop;
  return json_build_object('ok', ok, 'rejected', bad);
end $$;

-- ---------- ইউনিয়ন ----------
create or replace function union_save(p_token text, p jsonb) returns json
language plpgsql security definer set search_path = public as $$
declare u users; uid uuid;
begin
  u := _auth(p_token);
  uid := nullif(p->>'id','')::uuid;
  if coalesce(trim(p->>'name'),'') = '' then raise exception 'MISSING'; end if;
  if u.role = 'admin' then
    if uid is null then
      insert into unions(client_id, name, upazila, district, wards, config)
      values (nullif(p->>'client_id','')::uuid, trim(p->>'name'), coalesce(p->>'upazila',''), coalesce(p->>'district',''), coalesce((p->>'wards')::int, 9), coalesce(p->'config','{}'))
      returning id into uid;
    else
      update unions set client_id = nullif(p->>'client_id','')::uuid, name = trim(p->>'name'), upazila = coalesce(p->>'upazila',''),
        district = coalesce(p->>'district',''), wards = coalesce((p->>'wards')::int, 9), config = (coalesce(p->'config', config) - 'done' - 'locked' - 'unlockUntil' - 'lockDays' - 'submit' - 'accept' - 'back' - 'dupok') || (select coalesce(jsonb_object_agg(key, value), '{}'::jsonb) from jsonb_each(config) where key in ('done','locked','unlockUntil','lockDays','submit','accept','back','dupok')),
        active = coalesce((p->>'active')::boolean, active) where id = uid;
    end if;
  elsif u.role = 'supervisor' and (_perm(u, 'settings') or _perm(u, 'head')) then
    if uid is null then
      perform _union_limit(u.client_id);
      insert into unions(client_id, name, upazila, district, wards, config)
      values (u.client_id, trim(p->>'name'), coalesce(p->>'upazila',''), coalesce(p->>'district',''), coalesce((p->>'wards')::int, 9), coalesce(p->'config','{}'))
      returning id into uid;
      if not _perm(u, 'head') then update users set unions = unions || uid where id = u.id; end if;
    elsif uid = any(_scope(u)) then
      update unions set name = trim(p->>'name'), upazila = coalesce(p->>'upazila',''), district = coalesce(p->>'district',''),
        wards = coalesce((p->>'wards')::int, 9), config = (coalesce(p->'config', config) - 'done' - 'locked' - 'unlockUntil' - 'lockDays' - 'submit' - 'accept' - 'back' - 'dupok') || (select coalesce(jsonb_object_agg(key, value), '{}'::jsonb) from jsonb_each(config) where key in ('done','locked','unlockUntil','lockDays','submit','accept','back','dupok')),
        active = coalesce((p->>'active')::boolean, active) where id = uid;
    else raise exception 'PERM'; end if;
  elsif u.role = 'worker' then
    if uid is null then
      select id into uid from unions where client_id is not distinct from u.client_id and lower(trim(name)) = lower(trim(p->>'name')) limit 1;
      if uid is null then
        perform _union_limit(u.client_id);
        insert into unions(client_id, name, upazila, district, wards, config)
        values (u.client_id, trim(p->>'name'), coalesce(p->>'upazila',''), coalesce(p->>'district',''), coalesce((p->>'wards')::int, 9), coalesce(p->'config','{}'))
        returning id into uid;
      end if;
      update users set unions = (select coalesce(array_agg(distinct x), '{}') from unnest(unions || uid) x) where id = u.id;
    elsif uid = any(_scope(u)) then
      update unions set name = trim(p->>'name'), upazila = coalesce(p->>'upazila',''), district = coalesce(p->>'district',''),
        wards = coalesce((p->>'wards')::int, wards),
        config = jsonb_set(coalesce(config,'{}'::jsonb), '{villages}', coalesce(p->'config'->'villages','{}'::jsonb)) where id = uid;
    else raise exception 'PERM'; end if;
  else raise exception 'PERM'; end if;
  return json_build_object('id', uid);
end $$;

-- ---------- ব্যবহারকারী ----------
create or replace function user_save(p_token text, p jsonb) returns json
language plpgsql security definer set search_path = public, extensions as $$
declare u users; tid uuid; t users; lg text; rl text; cid uuid; un uuid; uns uuid[]; k text; sc uuid[];
begin
  u := _auth(p_token);
  tid := nullif(p->>'id','')::uuid; lg := lower(regexp_replace(coalesce(p->>'login',''), '\s', '', 'g'));
  if lg = '' or coalesce(p->>'name','') = '' then raise exception 'MISSING'; end if;
  if exists(select 1 from users where login = lg and id is distinct from tid) then raise exception 'LOGIN_TAKEN'; end if;
  if tid is not null then select * into t from users where id = tid; end if;
  rl := coalesce(t.role, p->>'role'); cid := nullif(p->>'client_id','')::uuid;
  uns := coalesce((select array_agg(x::uuid) from jsonb_array_elements_text(coalesce(p->'unions','[]'::jsonb)) x), '{}');
  un := coalesce(nullif(p->>'union_id','')::uuid, uns[1]);
  if rl = 'worker' and un is not null and not (un = any(uns)) then uns := uns || un; end if;
  if u.role = 'admin' then
    if tid = u.id then rl := 'admin'; end if;
  elsif u.role = 'supervisor' and _perm(u, 'workers') then
    sc := _scope(u);
    if rl = 'admin' then raise exception 'PERM'; end if;
    if rl = 'supervisor' and not _perm(u, 'head') then raise exception 'PERM'; end if;
    if t.id is not null and t.client_id is distinct from u.client_id then raise exception 'PERM'; end if;
    if t.id = u.id and not _perm(u, 'head') then raise exception 'PERM'; end if;
    cid := u.client_id;
    for k in select jsonb_object_keys(coalesce(p->'perms','{}'::jsonb)) loop
      -- আগে থেকে দেওয়া অনুমতি থেকে যায়; নতুন করে দিতে হলে নিজের সেই অনুমতি থাকতে হবে। কর্মীর ডাউনলোড ও একক আইডি শুধু অ্যাডমিন দেন।
      if coalesce((p->'perms'->>k)::int, 0) = 1 and coalesce((t.perms->>k)::int, 0) <> 1
         and (not _perm(u, k) or (rl = 'worker' and k in ('excel','word','solo'))) then raise exception 'PERM'; end if;
    end loop;
    if exists(select 1 from unnest(uns) x where not (x = any(sc))) then raise exception 'SCOPE'; end if;
  elsif tid = u.id then
    update users set name = p->>'name', phone = coalesce(p->>'phone','') where id = u.id;
    return json_build_object('id', u.id);
  else raise exception 'PERM'; end if;
  if rl = 'worker' and cid is null and un is not null then select client_id into cid from unions where id = un; end if;
  if tid is null then
    if coalesce(p->>'pw','') = '' then raise exception 'MISSING'; end if;
    insert into users(role, client_id, name, login, pw_hash, pw_plain, phone, perms, unions, union_id, wards)
    values (rl, cid, p->>'name', lg, crypt(p->>'pw', gen_salt('bf')), p->>'pw', coalesce(p->>'phone',''), coalesce(p->'perms','{}'), uns, un,
      coalesce((select array_agg(x::int) from jsonb_array_elements_text(coalesce(p->'wards','[]'::jsonb)) x), '{}'))
    returning id into tid;
  else
    update users set client_id = case when role = 'admin' then null else cid end, name = p->>'name', login = lg, phone = coalesce(p->>'phone',''),
      perms = coalesce(p->'perms', perms), unions = uns, union_id = un,
      wards = coalesce((select array_agg(x::int) from jsonb_array_elements_text(coalesce(p->'wards','[]'::jsonb)) x), '{}'),
      pw_hash = case when coalesce(p->>'pw','') <> '' then crypt(p->>'pw', gen_salt('bf')) else pw_hash end,
      pw_plain = case when coalesce(p->>'pw','') <> '' then p->>'pw' else pw_plain end
    where id = tid;
    if coalesce(p->>'pw','') <> '' and tid <> u.id then delete from sessions where user_id = tid; end if;
  end if;
  return json_build_object('id', tid);
end $$;

create or replace function user_set_active(p_token text, p_id uuid, p_active boolean) returns json
language plpgsql security definer set search_path = public as $$
declare u users; t users;
begin
  u := _auth(p_token);
  select * into t from users where id = p_id;
  if not found or t.id = u.id or t.role = 'admin' then raise exception 'PERM'; end if;
  if not (u.role = 'admin' or (u.role = 'supervisor' and _perm(u, 'workers') and t.client_id is not distinct from u.client_id
        and (t.role = 'worker' or _perm(u, 'head')))) then raise exception 'PERM'; end if;
  update users set active = p_active, deactivated_at = case when p_active then null else now() end where id = p_id;
  return json_build_object('ok', true);
end $$;

-- ---------- প্রোফাইল ও ব্যবহারের তথ্য ----------
create or replace function profile_save(p_token text, p jsonb) returns json
language plpgsql security definer set search_path = public as $$
declare u users; cur jsonb;
begin
  u := _auth(p_token, true);
  cur := coalesce(u.profile, '{}'::jsonb);
  if p ? 'address' then cur := jsonb_set(cur, '{address}', to_jsonb(coalesce(p->>'address',''))); end if;
  if p ? 'father' then cur := jsonb_set(cur, '{father}', to_jsonb(coalesce(p->>'father',''))); end if;
  if p ? 'nid' then cur := jsonb_set(cur, '{nid}', to_jsonb(coalesce(p->>'nid',''))); end if;
  if p ? 'docs' and jsonb_typeof(p->'docs') = 'array' then cur := jsonb_set(cur, '{docs}', p->'docs'); end if;
  if p ? 'photo' then cur := jsonb_set(cur, '{photo}', to_jsonb(coalesce(p->>'photo',''))); end if;
  cur := jsonb_set(cur, '{saved_at}', to_jsonb(now()));
  update users set profile = cur, name = coalesce(nullif(trim(p->>'name'),''), name), phone = coalesce(p->>'phone', phone) where id = u.id;
  return json_build_object('ok', true);
end $$;

create or replace function profile_get(p_token text, p_id uuid) returns json
language plpgsql security definer set search_path = public as $$
declare u users; t users;
begin
  u := _auth(p_token, true);
  select * into t from users where id = p_id;
  if not found then raise exception 'PERM'; end if;
  if not (t.id = u.id or u.role = 'admin' or (u.role = 'supervisor' and t.client_id is not distinct from u.client_id and _perm(u, 'workers'))) then raise exception 'PERM'; end if;
  return json_build_object('profile', t.profile, 'name', t.name, 'phone', t.phone, 'login', t.login,
    'pw', case when t.id <> u.id and (u.role = 'admin' or (u.role = 'supervisor' and _perm(u, 'head'))) then coalesce(t.pw_plain, '') else null end);
end $$;

create or replace function app_ping(p_token text, p_info jsonb) returns json
language plpgsql security definer set search_path = public as $$
declare u users;
begin
  u := _auth(p_token, true);
  update users set device = coalesce(p_info, '{}'::jsonb) || jsonb_build_object('ping', now()) where id = u.id;
  return json_build_object('ok', true);
end $$;

-- ---------- permissions on functions ----------
revoke execute on function _auth(text, boolean), _scope(users), _perm(users, text), _user_json(users) from public;
do $$ begin
  if exists(select 1 from pg_roles where rolname='anon') then
    execute 'revoke execute on function _auth(text, boolean), _scope(users), _perm(users, text), _user_json(users) from anon, authenticated';
    execute 'grant execute on function login(text,text), logout(text), change_password(text,text,text), bootstrap(text), entries_since(text,bigint), entries_push(text,jsonb), entry_delete(text,uuid), client_save(text,jsonb), union_save(text,jsonb), user_save(text,jsonb), user_set_active(text,uuid,boolean), profile_save(text,jsonb), profile_get(text,uuid), app_ping(text,jsonb) to anon, authenticated';
  end if; end $$;

-- ---------- first admin (login: admin / 1234, change it after first login) ----------
insert into users(role, name, login, pw_hash)
select 'admin', 'অ্যাডমিন', 'admin', extensions.crypt('1234', extensions.gen_salt('bf'))
where not exists(select 1 from users where role = 'admin');

-- ---------- নমুনা ক্লায়েন্ট, ইউনিয়ন আর ব্যবহারকারী (পরীক্ষার জন্য; পরে বন্ধ বা বদলে নিতে পারবেন) ----------
do $$ declare c uuid; un uuid; begin
  if not exists(select 1 from clients) then
    insert into clients(name, phone, note) values ('নমুনা ক্লায়েন্ট', '', 'পরীক্ষার জন্য') returning id into c;
    insert into unions(client_id, name, upazila, district, wards, config)
      values (c, '২ নং শুক্তাগড় ইউনিয়ন পরিষদ', 'রাজাপুর', 'ঝালকাঠি', 9, '{}') returning id into un;
    insert into users(role, client_id, name, login, pw_hash, perms, unions) values
      ('supervisor', c, 'নমুনা সুপারভাইজার', 'super1', extensions.crypt('1234', extensions.gen_salt('bf')),
       '{"view":1,"edit":1,"delete":0,"excel":1,"word":1,"workers":1,"chart":1,"settings":1}', array[un]);
    insert into users(role, client_id, name, login, pw_hash, perms, union_id, wards) values
      ('worker', c, 'তথ্য সংগ্রহকারী ১', 'w1', extensions.crypt('1234', extensions.gen_salt('bf')), '{"editOwn":1,"wardList":1}', un, '{1}'),
      ('worker', c, 'তথ্য সংগ্রহকারী ২', 'w2', extensions.crypt('1234', extensions.gen_salt('bf')), '{"editOwn":1,"wardList":1}', un, '{2}');
  end if; end $$;

-- ---------- ইউনিয়ন লক / ওয়ার্ড শেষ / পাসওয়ার্ড ----------
create or replace function union_lock(p_token text, p_id uuid, p_mode text, p_days int) returns json
language plpgsql security definer set search_path = public as $$
declare u users; c jsonb;
begin
  u := _auth(p_token);
  if not (u.role = 'admin' or (u.role = 'supervisor' and (_perm(u,'head') or _perm(u,'settings')) and p_id = any(_scope(u)))) then raise exception 'PERM'; end if;
  select config into c from unions where id = p_id;
  if not found then raise exception 'MISSING'; end if;
  c := coalesce(c, '{}'::jsonb);
  if p_mode = 'lock' then c := (c - 'unlockUntil') || jsonb_build_object('locked', true);
  elsif p_mode = 'unlock' then c := c || jsonb_build_object('locked', false, 'unlockUntil', now() + (greatest(coalesce(p_days,7),1) || ' days')::interval);
  elsif p_mode = 'auto' then c := c || jsonb_build_object('lockDays', greatest(coalesce(p_days,0),0));
  else raise exception 'MISSING'; end if;
  update unions set config = c where id = p_id;
  return json_build_object('ok', true);
end $$;

create or replace function ward_done(p_token text, p_union uuid, p_ward int, p_done boolean) returns json
language plpgsql security definer set search_path = public as $$
declare u users; c jsonb; d jsonb;
begin
  u := _auth(p_token, true);
  if not (p_union = any(_scope(u))) then raise exception 'SCOPE'; end if;
  if u.role = 'worker' and _ulocked(p_union) then raise exception 'PERM'; end if;
  select config into c from unions where id = p_union;
  d := coalesce(c->'done', '{}'::jsonb);
  if p_done then d := d || jsonb_build_object(p_ward::text, true); else d := d - p_ward::text; end if;
  update unions set config = coalesce(c,'{}'::jsonb) || jsonb_build_object('done', d) where id = p_union;
  return json_build_object('ok', true);
end $$;

create or replace function user_set_pw(p_token text, p_id uuid, p_pw text) returns json
language plpgsql security definer set search_path = public, extensions as $$
declare u users; t users;
begin
  u := _auth(p_token);
  if length(coalesce(p_pw,'')) < 4 then raise exception 'SHORTPW'; end if;
  select * into t from users where id = p_id;
  if not found or t.id = u.id or t.role = 'admin' then raise exception 'PERM'; end if;
  if not (u.role = 'admin' or (u.role = 'supervisor' and _perm(u, 'workers') and t.client_id is not distinct from u.client_id
        and (t.role = 'worker' or _perm(u, 'head')))) then raise exception 'PERM'; end if;
  update users set pw_hash = crypt(p_pw, gen_salt('bf')), pw_plain = p_pw where id = p_id;
  delete from sessions where user_id = p_id;
  return json_build_object('ok', true);
end $$;

grant execute on function union_lock(text,uuid,text,int), ward_done(text,uuid,int,boolean), user_set_pw(text,uuid,text) to anon;
revoke execute on function _ulocked(uuid) from public;

-- ============================================================
-- v6 আপডেট: ক্লায়েন্টের ইমেইল, ক্লায়েন্ট ডিলিট, নিজের আইডি/পাসওয়ার্ড বদল
-- ============================================================
alter table clients add column if not exists email text default '';

create or replace function client_save(p_token text, p jsonb) returns json
language plpgsql security definer set search_path = public as $$
declare u users; cid uuid;
begin
  u := _auth(p_token);
  if u.role <> 'admin' then raise exception 'PERM'; end if;
  cid := nullif(p->>'id','')::uuid;
  if cid is null then
    insert into clients(name, phone, email, note) values (p->>'name', coalesce(p->>'phone',''), coalesce(p->>'email',''), coalesce(p->>'note','')) returning id into cid;
  else
    update clients set name = p->>'name', phone = coalesce(p->>'phone',''), email = coalesce(p->>'email', email, ''), note = coalesce(p->>'note',''),
      active = coalesce((p->>'active')::boolean, active) where id = cid;
  end if;
  return json_build_object('id', cid);
end $$;

-- ক্লায়েন্ট পুরোপুরি মুছে ফেলা (শুধু অ্যাডমিন): তার ইউনিয়ন, খানা, ব্যবহারকারী সব
create or replace function client_delete(p_token text, p_id uuid) returns json
language plpgsql security definer set search_path = public as $$
declare u users; un uuid[]; us uuid[];
begin
  u := _auth(p_token);
  if u.role <> 'admin' then raise exception 'PERM'; end if;
  if not exists(select 1 from clients where id = p_id) then raise exception 'MISSING'; end if;
  select coalesce(array_agg(id), '{}') into un from unions where client_id = p_id;
  select coalesce(array_agg(id), '{}') into us from users where client_id = p_id and role <> 'admin';
  delete from entries where union_id = any(un);
  update entries set created_by = null where created_by = any(us);
  update entries set updated_by = null where updated_by = any(us);
  delete from sessions where user_id = any(us);
  update users set union_id = null where union_id = any(un);
  update users set unions = array(select x from unnest(unions) x where not (x = any(un))) where unions && un;
  delete from users where id = any(us);
  delete from unions where id = any(un);
  delete from clients where id = p_id;
  return json_build_object('ok', true);
end $$;

-- নিজের ইউজার আইডি ও পাসওয়ার্ড নিজে বদলানো (সবাই পারবে, তথ্য সংগ্রহকারীও)
create or replace function self_update(p_token text, p_old text, p_login text, p_new text) returns json
language plpgsql security definer set search_path = public, extensions as $$
declare u users; lg text;
begin
  u := _auth(p_token);
  if u.pw_hash <> crypt(coalesce(p_old,''), u.pw_hash) then raise exception 'BADOLD'; end if;
  lg := lower(regexp_replace(coalesce(p_login,''), '\s', '', 'g'));
  if lg = '' then lg := u.login; end if;
  if lg !~ '^[a-z0-9._-]{3,}$' then raise exception 'BADLOGINID'; end if;
  if exists(select 1 from users where login = lg and id <> u.id) then raise exception 'LOGIN_TAKEN'; end if;
  if coalesce(p_new,'') <> '' and length(p_new) < 4 then raise exception 'SHORTPW'; end if;
  update users set login = lg,
    pw_hash = case when coalesce(p_new,'') <> '' then crypt(p_new, gen_salt('bf')) else pw_hash end,
    pw_plain = case when coalesce(p_new,'') <> '' then p_new else pw_plain end
  where id = u.id;
  return json_build_object('ok', true, 'login', lg);
end $$;

-- পুরনো পাসওয়ার্ড বদল: এখন তথ্য সংগ্রহকারীও পারবে
create or replace function change_password(p_token text, p_old text, p_new text) returns json
language plpgsql security definer set search_path = public, extensions as $$
declare u users;
begin
  u := _auth(p_token);
  if u.pw_hash <> crypt(p_old, u.pw_hash) then raise exception 'BADOLD'; end if;
  if length(coalesce(p_new,'')) < 4 then raise exception 'SHORTPW'; end if;
  update users set pw_hash = crypt(p_new, gen_salt('bf')), pw_plain = p_new where id = u.id;
  return json_build_object('ok', true);
end $$;

do $$ begin
  if exists(select 1 from pg_roles where rolname='anon') then
    execute 'grant execute on function client_delete(text,uuid), self_update(text,text,text,text), client_save(text,jsonb), change_password(text,text,text) to anon, authenticated';
  end if; end $$;

-- =====================================================================
-- v7: রিসাইকেল বিন (মুছে ফেলা জিনিস ৩০ দিন পর্যন্ত ফেরত আনা যায়)
-- =====================================================================
create table if not exists trash(
  id uuid primary key default gen_random_uuid(),
  kind text not null, label text default '', client_id uuid, union_id uuid,
  data jsonb not null default '{}'::jsonb,
  deleted_by uuid, deleted_by_name text default '', deleted_at timestamptz not null default now());
alter table trash enable row level security;
do $$ begin
  if exists(select 1 from pg_roles where rolname='anon') then
    execute 'revoke all on trash from anon, authenticated';
  end if; end $$;

-- ৩০ দিনের পুরনো জিনিস একেবারে মুছে ফেলা
create or replace function _trash_clean() returns void
language sql security definer set search_path = public as $$
  delete from trash where deleted_at < now() - interval '30 days';
  delete from entries where deleted and updated_at < now() - interval '30 days';
$$;

-- ক্লায়েন্ট মুছলে আগে পুরোটা রিসাইকেল বিনে রাখা হয়
create or replace function client_delete(p_token text, p_id uuid) returns json
language plpgsql security definer set search_path = public as $$
declare u users; c clients; un uuid[]; us uuid[];
begin
  u := _auth(p_token);
  if u.role <> 'admin' then raise exception 'PERM'; end if;
  select * into c from clients where id = p_id;
  if not found then raise exception 'MISSING'; end if;
  select coalesce(array_agg(id), '{}') into un from unions where client_id = p_id;
  select coalesce(array_agg(id), '{}') into us from users where client_id = p_id and role <> 'admin';
  insert into trash(kind, label, client_id, data, deleted_by, deleted_by_name)
  values ('client', c.name, c.id, jsonb_build_object(
    'client', to_jsonb(c),
    'unions', (select coalesce(jsonb_agg(to_jsonb(x)), '[]') from unions x where x.id = any(un)),
    'users', (select coalesce(jsonb_agg(to_jsonb(x)), '[]') from users x where x.id = any(us)),
    'entries', (select coalesce(jsonb_agg(to_jsonb(x)), '[]') from entries x where x.union_id = any(un))),
    u.id, u.name);
  delete from entries where union_id = any(un);
  update entries set created_by = null where created_by = any(us);
  update entries set updated_by = null where updated_by = any(us);
  delete from sessions where user_id = any(us);
  update users set union_id = null where union_id = any(un);
  update users set unions = array(select x from unnest(unions) x where not (x = any(un))) where unions && un;
  delete from users where id = any(us);
  delete from unions where id = any(un);
  delete from clients where id = p_id;
  return json_build_object('ok', true);
end $$;

-- ইউনিয়ন মুছে ফেলা (অ্যাডমিন বা প্রধান), আগে রিসাইকেল বিনে রাখা হয়
create or replace function union_delete(p_token text, p_id uuid) returns json
language plpgsql security definer set search_path = public as $$
declare u users; x unions;
begin
  u := _auth(p_token);
  select * into x from unions where id = p_id;
  if not found then raise exception 'MISSING'; end if;
  if not (u.role = 'admin' or (u.role = 'supervisor' and coalesce((u.perms->>'head')::int,0) = 1 and x.client_id = u.client_id)) then raise exception 'PERM'; end if;
  if u.role <> 'admin' and jsonb_typeof(x.config->'accept') = 'object' then raise exception 'LOCKED'; end if;
  insert into trash(kind, label, client_id, union_id, data, deleted_by, deleted_by_name)
  values ('union', x.name, x.client_id, x.id, jsonb_build_object(
    'union', to_jsonb(x),
    'entries', (select coalesce(jsonb_agg(to_jsonb(e)), '[]') from entries e where e.union_id = p_id),
    'u1', (select coalesce(jsonb_agg(id), '[]') from users where union_id = p_id),
    'u2', (select coalesce(jsonb_agg(id), '[]') from users where p_id = any(unions))),
    u.id, u.name);
  delete from entries where union_id = p_id;
  update users set union_id = null where union_id = p_id;
  update users set unions = array_remove(unions, p_id) where p_id = any(unions);
  delete from unions where id = p_id;
  return json_build_object('ok', true);
end $$;

-- রিসাইকেল বিনের তালিকা: যে যার সীমার মধ্যে দেখবে
create or replace function trash_list(p_token text) returns json
language plpgsql security definer set search_path = public as $$
declare u users; sc uuid[]; head boolean;
begin
  u := _auth(p_token); sc := _scope(u);
  head := u.role = 'supervisor' and coalesce((u.perms->>'head')::int,0) = 1;
  perform _trash_clean();
  return json_build_object(
    'entries', (select coalesce(json_agg(r order by r.updated_at desc), '[]') from (
      select e.id, e.union_id, e.ward, e.holding, e.owner, e.village, e.updated_at, e.created_by,
             (select name from users where id = e.updated_by) as by_name
      from entries e where e.deleted and e.union_id = any(sc)
        and (u.role <> 'worker' or e.created_by = u.id)
      limit 2000) r),
    'items', (select coalesce(json_agg(r order by r.deleted_at desc), '[]') from (
      select t.id, t.kind, t.label, t.client_id, t.union_id, t.deleted_at, t.deleted_by_name,
             jsonb_array_length(coalesce(t.data->'entries','[]')) as n
      from trash t where u.role = 'admin' or (head and t.kind = 'union' and t.client_id = u.client_id)) r));
end $$;

-- ফেরত আনা
create or replace function trash_restore(p_token text, p_kind text, p_id uuid) returns json
language plpgsql security definer set search_path = public as $$
declare u users; e entries; t trash; d jsonb;
begin
  u := _auth(p_token);
  if p_kind = 'entry' then
    select * into e from entries where id = p_id and deleted;
    if not found or not (e.union_id = any(_scope(u))) then raise exception 'SCOPE'; end if;
    if u.role = 'supervisor' and not _perm(u, 'delete') then raise exception 'PERM'; end if;
    if u.role = 'worker' and e.created_by <> u.id then raise exception 'PERM'; end if;
    if u.role <> 'admin' and _accepted(e.union_id) then raise exception 'LOCKED'; end if;
    update entries set deleted = false, updated_at = now(), updated_by = u.id, rev = nextval('entry_rev') where id = p_id;
    return json_build_object('ok', true);
  end if;
  select * into t from trash where id = p_id;
  if not found then raise exception 'MISSING'; end if;
  if not (u.role = 'admin' or (t.kind = 'union' and u.role = 'supervisor' and coalesce((u.perms->>'head')::int,0) = 1 and t.client_id = u.client_id)) then raise exception 'PERM'; end if;
  d := t.data;
  if t.kind = 'client' then
    if exists(select 1 from users x join jsonb_array_elements(d->'users') j on x.login = j->>'login') then raise exception 'LOGIN_TAKEN'; end if;
    insert into clients select * from jsonb_populate_record(null::clients, d->'client') on conflict (id) do nothing;
    insert into unions select * from jsonb_populate_recordset(null::unions, d->'unions') on conflict (id) do nothing;
    insert into users select * from jsonb_populate_recordset(null::users, d->'users') on conflict (id) do nothing;
  elsif t.kind = 'union' then
    if not exists(select 1 from clients where id = t.client_id) and t.client_id is not null then raise exception 'MISSING'; end if;
    insert into unions select * from jsonb_populate_record(null::unions, d->'union') on conflict (id) do nothing;
    update users set union_id = t.union_id where id in (select (j#>>'{}')::uuid from jsonb_array_elements(d->'u1') j) and union_id is null;
    update users set unions = array_append(unions, t.union_id) where id in (select (j#>>'{}')::uuid from jsonb_array_elements(d->'u2') j) and not (t.union_id = any(unions));
  end if;
  insert into entries select * from jsonb_populate_recordset(null::entries, d->'entries') on conflict (id) do nothing;
  update entries set created_by = null where created_by is not null and created_by not in (select id from users)
    and id in (select (j->>'id')::uuid from jsonb_array_elements(d->'entries') j);
  update entries set rev = nextval('entry_rev') where id in (select (j->>'id')::uuid from jsonb_array_elements(d->'entries') j);
  delete from trash where id = p_id;
  return json_build_object('ok', true);
end $$;

-- একেবারে মুছে ফেলা: শুধু অ্যাডমিন
create or replace function trash_purge(p_token text, p_kind text, p_id uuid) returns json
language plpgsql security definer set search_path = public as $$
declare u users;
begin
  u := _auth(p_token);
  if u.role <> 'admin' then raise exception 'PERM'; end if;
  if p_kind = 'entry' then delete from entries where id = p_id and deleted;
  else delete from trash where id = p_id; end if;
  return json_build_object('ok', true);
end $$;

do $$ begin
  if exists(select 1 from pg_roles where rolname='anon') then
    execute 'grant execute on function client_delete(text,uuid), union_delete(text,uuid), trash_list(text), trash_restore(text,text,uuid), trash_purge(text,text,uuid) to anon, authenticated';
  end if; end $$;

-- =====================================================================
-- v8: আইডি ডিলিট (রিসাইকেল বিনে যায়, ৩০ দিনের মধ্যে ফেরত আনা যায়)
-- =====================================================================
create or replace function user_delete(p_token text, p_id uuid) returns json
language plpgsql security definer set search_path = public as $$
declare u users; t users;
begin
  u := _auth(p_token);
  select * into t from users where id = p_id;
  if not found or t.id = u.id or t.role = 'admin' then raise exception 'PERM'; end if;
  if not (u.role = 'admin' or (u.role = 'supervisor' and _perm(u, 'workers') and t.client_id is not distinct from u.client_id
        and (t.role = 'worker' or _perm(u, 'head')))) then raise exception 'PERM'; end if;
  insert into trash(kind, label, client_id, data, deleted_by, deleted_by_name)
  values ('user', t.name || ' (' || t.login || ')', t.client_id, jsonb_build_object(
    'user', to_jsonb(t),
    'cb', (select coalesce(jsonb_agg(id), '[]') from entries where created_by = t.id),
    'ub', (select coalesce(jsonb_agg(id), '[]') from entries where updated_by = t.id)), u.id, u.name);
  update entries set created_by = null where created_by = t.id;
  update entries set updated_by = null where updated_by = t.id;
  delete from sessions where user_id = t.id;
  delete from users where id = t.id;
  return json_build_object('ok', true);
end $$;

create or replace function trash_list(p_token text) returns json
language plpgsql security definer set search_path = public as $$
declare u users; sc uuid[]; head boolean;
begin
  u := _auth(p_token); sc := _scope(u);
  head := u.role = 'supervisor' and coalesce((u.perms->>'head')::int,0) = 1;
  perform _trash_clean();
  return json_build_object(
    'entries', (select coalesce(json_agg(r order by r.updated_at desc), '[]') from (
      select e.id, e.union_id, e.ward, e.holding, e.owner, e.village, e.updated_at, e.created_by,
             (select name from users where id = e.updated_by) as by_name
      from entries e where e.deleted and e.union_id = any(sc)
        and (u.role <> 'worker' or e.created_by = u.id)
      limit 2000) r),
    'items', (select coalesce(json_agg(r order by r.deleted_at desc), '[]') from (
      select t.id, t.kind, t.label, t.client_id, t.union_id, t.deleted_at, t.deleted_by_name,
             jsonb_array_length(coalesce(t.data->'entries', t.data->'cb', '[]')) as n
      from trash t where u.role = 'admin' or (head and t.kind in ('union','user') and t.client_id = u.client_id)) r));
end $$;

create or replace function trash_restore(p_token text, p_kind text, p_id uuid) returns json
language plpgsql security definer set search_path = public as $$
declare u users; e entries; t trash; d jsonb; uid uuid;
begin
  u := _auth(p_token);
  if p_kind = 'entry' then
    select * into e from entries where id = p_id and deleted;
    if not found or not (e.union_id = any(_scope(u))) then raise exception 'SCOPE'; end if;
    if u.role = 'supervisor' and not _perm(u, 'delete') then raise exception 'PERM'; end if;
    if u.role = 'worker' and e.created_by <> u.id then raise exception 'PERM'; end if;
    if u.role <> 'admin' and _accepted(e.union_id) then raise exception 'LOCKED'; end if;
    update entries set deleted = false, updated_at = now(), updated_by = u.id, rev = nextval('entry_rev') where id = p_id;
    return json_build_object('ok', true);
  end if;
  select * into t from trash where id = p_id;
  if not found then raise exception 'MISSING'; end if;
  if not (u.role = 'admin' or (t.kind in ('union','user') and u.role = 'supervisor' and coalesce((u.perms->>'head')::int,0) = 1 and t.client_id = u.client_id)) then raise exception 'PERM'; end if;
  d := t.data;
  if t.kind = 'user' then
    if exists(select 1 from users where login = d->'user'->>'login') then raise exception 'LOGIN_TAKEN'; end if;
    if t.client_id is not null and not exists(select 1 from clients where id = t.client_id) then raise exception 'MISSING'; end if;
    insert into users select * from jsonb_populate_record(null::users, d->'user') on conflict (id) do nothing;
    uid := (d->'user'->>'id')::uuid;
    update users set union_id = null where id = uid and union_id is not null and union_id not in (select id from unions);
    update users set unions = array(select x from unnest(unions) x where x in (select id from unions)) where id = uid;
    update entries set created_by = uid, rev = nextval('entry_rev') where created_by is null and id in (select (j#>>'{}')::uuid from jsonb_array_elements(d->'cb') j);
    update entries set updated_by = uid where updated_by is null and id in (select (j#>>'{}')::uuid from jsonb_array_elements(d->'ub') j);
    delete from trash where id = p_id;
    return json_build_object('ok', true);
  end if;
  if t.kind = 'client' then
    if exists(select 1 from users x join jsonb_array_elements(d->'users') j on x.login = j->>'login') then raise exception 'LOGIN_TAKEN'; end if;
    insert into clients select * from jsonb_populate_record(null::clients, d->'client') on conflict (id) do nothing;
    insert into unions select * from jsonb_populate_recordset(null::unions, d->'unions') on conflict (id) do nothing;
    insert into users select * from jsonb_populate_recordset(null::users, d->'users') on conflict (id) do nothing;
  elsif t.kind = 'union' then
    if not exists(select 1 from clients where id = t.client_id) and t.client_id is not null then raise exception 'MISSING'; end if;
    insert into unions select * from jsonb_populate_record(null::unions, d->'union') on conflict (id) do nothing;
    update users set union_id = t.union_id where id in (select (j#>>'{}')::uuid from jsonb_array_elements(d->'u1') j) and union_id is null;
    update users set unions = array_append(unions, t.union_id) where id in (select (j#>>'{}')::uuid from jsonb_array_elements(d->'u2') j) and not (t.union_id = any(unions));
  end if;
  insert into entries select * from jsonb_populate_recordset(null::entries, d->'entries') on conflict (id) do nothing;
  update entries set created_by = null where created_by is not null and created_by not in (select id from users)
    and id in (select (j->>'id')::uuid from jsonb_array_elements(d->'entries') j);
  update entries set rev = nextval('entry_rev') where id in (select (j->>'id')::uuid from jsonb_array_elements(d->'entries') j);
  delete from trash where id = p_id;
  return json_build_object('ok', true);
end $$;

do $$ begin
  if exists(select 1 from pg_roles where rolname='anon') then
    execute 'grant execute on function user_delete(text,uuid), trash_list(text), trash_restore(text,text,uuid) to anon, authenticated';
  end if; end $$;

-- ===== v9: client app updates (admin publishes) + keep-alive ping =====
create table if not exists app_release (id int primary key default 1 check (id = 1), v text not null default '', note text default '', at timestamptz default now(), by_name text default '');
alter table app_release enable row level security;
insert into app_release (id, v) values (1, '2.0') on conflict (id) do nothing;
create table if not exists keepalive (id int primary key default 1 check (id = 1), at timestamptz default now(), n bigint default 0);
alter table keepalive enable row level security;

create or replace function release_get() returns json
language sql security definer set search_path = public as $$
  select coalesce((select json_build_object('v', v, 'note', note, 'at', at) from app_release where id = 1), json_build_object('v', ''));
$$;

create or replace function release_publish(p_token text, p_v text, p_note text) returns json
language plpgsql security definer set search_path = public as $$
declare u users;
begin
  u := _auth(p_token, true);
  if u.role <> 'admin' then raise exception 'PERM'; end if;
  insert into app_release (id, v, note, at, by_name) values (1, coalesce(p_v,''), coalesce(p_note,''), now(), u.name)
    on conflict (id) do update set v = excluded.v, note = excluded.note, at = now(), by_name = excluded.by_name;
  return release_get();
end $$;

create or replace function ping() returns json
language sql security definer set search_path = public as $$
  insert into keepalive (id, at, n) values (1, now(), 1) on conflict (id) do update set at = now(), n = keepalive.n + 1
  returning json_build_object('ok', true, 'at', at, 'n', n);
$$;

do $$ begin
  if exists(select 1 from pg_roles where rolname='anon') then
    execute 'grant execute on function release_get(), release_publish(text,text,text), ping() to anon, authenticated';
  end if; end $$;

-- =====================================================================
-- v2.0: "কার অধীনে কাজ করছি" দেখার অনুরোধ ও অনুমতি, তালিকার ছোট ছবি
-- =====================================================================
create or replace function boss_ask(p_token text) returns json
language plpgsql security definer set search_path = public as $$
declare u users;
begin
  u := _auth(p_token);
  if u.role <> 'worker' or coalesce((u.perms->>'solo')::int, 0) = 1 then raise exception 'PERM'; end if;
  if coalesce(u.boss->>'st', '') not in ('ok', 'ask') then
    update users set boss = jsonb_build_object('st', 'ask', 'at', now()) where id = u.id;
  end if;
  return json_build_object('ok', true);
end $$;

create or replace function boss_set(p_token text, p_id uuid, p_ok boolean) returns json
language plpgsql security definer set search_path = public as $$
declare u users;
begin
  u := _auth(p_token);
  if u.role <> 'admin' then raise exception 'PERM'; end if;
  update users set boss = jsonb_build_object('st', case when p_ok then 'ok' else 'no' end, 'at', now()) where id = p_id and role = 'worker';
  if not found then raise exception 'MISSING'; end if;
  return json_build_object('ok', true);
end $$;

create or replace function photos_get(p_token text, p_ids uuid[]) returns json
language plpgsql security definer set search_path = public as $$
declare u users;
begin
  u := _auth(p_token, true);
  return (select coalesce(json_object_agg(t.id, t.profile->>'photo'), '{}'::json) from users t
    where t.id = any(p_ids[1:60]) and coalesce(t.profile->>'photo', '') <> ''
      and (t.id = u.id or u.role = 'admin' or (u.role = 'supervisor' and t.client_id is not distinct from u.client_id and _perm(u, 'workers'))));
end $$;

do $$ begin
  if exists(select 1 from pg_roles where rolname='anon') then
    execute 'grant execute on function boss_ask(text), boss_set(text,uuid,boolean), photos_get(text,uuid[]) to anon, authenticated';
  end if; end $$;

-- =====================================================================
-- v2.2: অ্যাডমিন থেকে প্রোফাইল বদল, কয়টা ফোনে চলছে, প্রতিদিনের অটো ব্যাকআপ
-- =====================================================================
alter table sessions add column if not exists device jsonb;

create or replace function _manages(u users, t users) returns boolean language sql immutable as $$
  select u.role = 'admin' or (u.role = 'supervisor' and _perm(u, 'workers') and t.role <> 'admin'
    and t.client_id is not distinct from u.client_id and (t.role = 'worker' or _perm(u, 'head'))) $$;

-- প্রতিটা লগইনে কোন ফোন, সেটা মনে রাখা হয়। অ্যাডমিনের "ফোনে যেমন দেখা যায়" (pv) কর্মীর লগইন হিসেবে গোনা হয় না।
create or replace function app_ping(p_token text, p_info jsonb) returns json
language plpgsql security definer set search_path = public as $$
declare u users; d jsonb; pv boolean := coalesce(p_info->>'pv', '') = '1'; first boolean;
begin
  u := _auth(p_token, true);
  d := coalesce(p_info, '{}'::jsonb) || jsonb_build_object('ping', now());
  select device is null into first from sessions where token = p_token;
  update sessions set device = d where token = p_token;
  if pv then
    if first then update users set logins = greatest(logins - 1, 0) where id = u.id; end if;
  else
    update users set device = d where id = u.id;
  end if;
  return json_build_object('ok', true);
end $$;

create or replace function devices_get(p_token text, p_id uuid) returns json
language plpgsql security definer set search_path = public as $$
declare u users; t users;
begin
  u := _auth(p_token, true);
  select * into t from users where id = p_id;
  if not found or not (t.id = u.id or _manages(u, t)) then raise exception 'PERM'; end if;
  return json_build_object('logins', t.logins, 'rows', (select coalesce(json_agg(json_build_object(
      'sid', md5(s.token), 'at', s.created_at, 'used', s.last_used, 'dev', s.device->>'dev', 'ua', s.device->>'ua',
      'app', s.device->'standalone', 'pv', coalesce(s.device->>'pv','') = '1', 'me', s.token = p_token) order by s.last_used desc), '[]')
    from (select * from sessions where user_id = t.id order by last_used desc limit 100) s));
end $$;

-- একটা ফোন থেকে বের করে দেওয়া (পাসওয়ার্ড বদলানো ছাড়াই)
create or replace function device_end(p_token text, p_id uuid, p_sid text) returns json
language plpgsql security definer set search_path = public as $$
declare u users; t users;
begin
  u := _auth(p_token);
  select * into t from users where id = p_id;
  if not found or not (t.id = u.id or _manages(u, t)) then raise exception 'PERM'; end if;
  delete from sessions where user_id = t.id and md5(token) = p_sid and token <> p_token;
  return json_build_object('ok', true);
end $$;

-- অ্যাডমিন/প্রধান অন্যের নাম, মোবাইল, ছবি আর ব্যক্তিগত তথ্য বদলান। যে ঘর পাঠানো হয় শুধু সেটাই বদলায়।
create or replace function profile_set(p_token text, p_id uuid, p jsonb) returns json
language plpgsql security definer set search_path = public as $$
declare u users; t users; cur jsonb; k text;
begin
  u := _auth(p_token);
  select * into t from users where id = p_id;
  if not found or not (t.id = u.id or _manages(u, t)) then raise exception 'PERM'; end if;
  cur := coalesce(t.profile, '{}'::jsonb);
  foreach k in array array['address','father','nid','photo'] loop
    if p ? k then cur := jsonb_set(cur, array[k], to_jsonb(coalesce(p->>k, ''))); end if;
  end loop;
  update users set profile = cur, name = coalesce(nullif(trim(p->>'name'), ''), name), phone = coalesce(p->>'phone', phone) where id = t.id;
  return json_build_object('ok', true);
end $$;

-- ---------- প্রতিদিনের ব্যাকআপ (১৪ দিন থাকে) ----------
create table if not exists backups(
  day date primary key, at timestamptz not null default now(), n int not null default 0, data jsonb not null);
alter table backups enable row level security;
do $$ begin
  if exists(select 1 from pg_roles where rolname='anon') then
    execute 'revoke all on backups from anon, authenticated';
  end if; end $$;

create or replace function _backup_day() returns date
language plpgsql security definer set search_path = public as $$
declare d date := (now() at time zone 'Asia/Dhaka')::date; c int;
begin
  if exists(select 1 from backups where day = d) then return d; end if;
  if not pg_try_advisory_xact_lock(724031) then return null; end if;
  select count(*) into c from entries where not deleted;
  insert into backups(day, n, data) values (d, c, jsonb_build_object(
    'clients', (select coalesce(jsonb_agg(to_jsonb(x)), '[]') from clients x),
    'unions', (select coalesce(jsonb_agg(to_jsonb(x)), '[]') from unions x),
    'payments', (select coalesce(jsonb_agg(to_jsonb(x)), '[]') from payments x),
    'users', (select coalesce(jsonb_agg(to_jsonb(x) - 'pw_hash' - 'pw_plain' - 'device' || jsonb_build_object('profile', x.profile - 'photo' - 'docs')), '[]') from users x),
    'entries', (select coalesce(jsonb_agg(to_jsonb(x) - 'deleted' - 'rev' || jsonb_build_object('data', x.data - 'photo')), '[]') from entries x where not x.deleted)))
  on conflict (day) do nothing;
  delete from backups where day < d - 13;
  delete from entry_log where at < now() - interval '400 days';
  return d;
end $$;

-- বাইরে থেকে ডাকলে শুধু আজকেরটা না থাকলে বানায়; কোনো তথ্য ফেরত দেয় না
create or replace function backup_run() returns json
language sql security definer set search_path = public as $$ select json_build_object('ok', true, 'day', _backup_day()) $$;

create or replace function backup_list(p_token text) returns json
language plpgsql security definer set search_path = public as $$
declare u users;
begin
  u := _auth(p_token);
  if u.role <> 'admin' then raise exception 'PERM'; end if;
  return json_build_object('rows', (select coalesce(json_agg(json_build_object('day', day, 'at', at, 'n', n) order by day desc), '[]') from backups),
    'db', pg_database_size(current_database()));
end $$;

create or replace function backup_get(p_token text, p_day date) returns json
language plpgsql security definer set search_path = public as $$
declare u users;
begin
  u := _auth(p_token);
  if u.role <> 'admin' then raise exception 'PERM'; end if;
  return (select json_build_object('day', day, 'at', at, 'n', n, 'data', data) from backups where day = p_day);
end $$;

-- ওই দিনের ব্যাকআপে ছিল কিন্তু এখন মোছা, শুধু সেই খানাগুলো ফেরত আনে। এখনকার কোনো খানা বদলায় না।
create or replace function backup_restore(p_token text, p_day date) returns json
language plpgsql security definer set search_path = public as $$
declare u users; a int; b int;
begin
  u := _auth(p_token);
  if u.role <> 'admin' then raise exception 'PERM'; end if;
  create temp table _bk on commit drop as
    select (x->>'id')::uuid id, x from backups k, jsonb_array_elements(k.data->'entries') x where k.day = p_day;
  update entries e set deleted = false, updated_at = now(), updated_by = u.id, rev = nextval('entry_rev')
    from _bk where _bk.id = e.id and e.deleted;
  get diagnostics a = row_count;
  insert into entries(id, union_id, ward, holding, village, owner, data, created_by, created_at, updated_at, updated_by)
    select _bk.id, (x->>'union_id')::uuid, (x->>'ward')::int, x->>'holding', x->>'village', x->>'owner', x->'data',
      (select id from users where id = nullif(x->>'created_by','')::uuid), (x->>'created_at')::timestamptz, now(), u.id
    from _bk where exists(select 1 from unions where id = (x->>'union_id')::uuid) on conflict (id) do nothing;
  get diagnostics b = row_count;
  return json_build_object('ok', true, 'n', a + b);
end $$;

revoke execute on function _backup_day(), _manages(users, users) from public;
do $$ begin
  if exists(select 1 from pg_roles where rolname='anon') then
    execute 'revoke execute on function _backup_day(), _manages(users, users) from anon, authenticated';
    execute 'grant execute on function app_ping(text,jsonb), devices_get(text,uuid), device_end(text,uuid,text), profile_set(text,uuid,jsonb), backup_run(), backup_list(text), backup_get(text,date), backup_restore(text,date) to anon, authenticated';
  end if; end $$;

-- সার্ভার নিজেই রোজ রাত ২:১৫-তে ব্যাকআপ রাখে। pg_cron না থাকলে অ্যাপ আর GitHub রোজ ব্যাকআপ চালায়।
do $$ begin
  create extension if not exists pg_cron;
  perform cron.schedule('khana-backup', '15 20 * * *', 'select public._backup_day()');
exception when others then raise notice 'pg_cron: %', sqlerrm; end $$;

-- =====================================================================
-- v2.3: অন/অফ সুইচ, নোটিশ, কে কী বদলেছে, ইউনিয়ন বুঝে নেওয়া, হিসাব, ইউনিয়নের সীমা, ফোনের নাম
-- =====================================================================
create table if not exists app_settings(id int primary key default 1 check (id = 1), data jsonb not null default '{}'::jsonb);
insert into app_settings(id) values (1) on conflict do nothing;
create table if not exists entry_log(
  id bigserial primary key, entry_id uuid not null, union_id uuid not null, who uuid, who_name text,
  at timestamptz not null default now(), act text not null, ch jsonb not null default '{}'::jsonb);
create index if not exists entry_log_e on entry_log(entry_id, id);
create index if not exists entry_log_u on entry_log(union_id, id);
create table if not exists payments(
  id uuid primary key default gen_random_uuid(), client_id uuid not null, amount numeric not null, day date not null, note text default '',
  created_at timestamptz not null default now());
alter table app_settings enable row level security;
alter table entry_log enable row level security;
alter table payments enable row level security;
do $$ begin
  if exists(select 1 from pg_roles where rolname='anon') then
    execute 'revoke all on app_settings, entry_log, payments from anon, authenticated';
    execute 'revoke all on sequence entry_log_id_seq from anon, authenticated';
  end if; end $$;

create or replace function _settings(p_admin boolean) returns jsonb language sql stable security definer set search_path = public as $$
  select coalesce((select case when p_admin then data else data - 'priv' end from app_settings where id = 1), '{}'::jsonb) $$;

-- null দিলে ওই অংশ মুছে যায়, বাকিটা যেমন ছিল থাকে
create or replace function _merge(a jsonb, b jsonb) returns jsonb language sql immutable as $$
  select coalesce(a,'{}'::jsonb) - (select coalesce(array_agg(key), '{}') from jsonb_each(coalesce(b,'{}'::jsonb)))
    || (select coalesce(jsonb_object_agg(key, value), '{}'::jsonb) from jsonb_each(coalesce(b,'{}'::jsonb)) where jsonb_typeof(value) <> 'null') $$;

create or replace function settings_save(p_token text, p jsonb) returns json
language plpgsql security definer set search_path = public as $$
declare u users;
begin
  u := _auth(p_token);
  if u.role <> 'admin' then raise exception 'PERM'; end if;
  update app_settings set data = _merge(data, p) where id = 1;
  return json_build_object('ok', true);
end $$;

create or replace function client_cfg(p_token text, p_id uuid, p jsonb) returns json
language plpgsql security definer set search_path = public as $$
declare u users;
begin
  u := _auth(p_token);
  if u.role <> 'admin' then raise exception 'PERM'; end if;
  update clients set config = _merge(config, p) where id = p_id;
  if not found then raise exception 'MISSING'; end if;
  return json_build_object('ok', true);
end $$;

-- সীমা শেষ হলে কর্মী/প্রধান আরেকটা ইউনিয়ন চাইলে অ্যাডমিনের কাছে অনুরোধ
create or replace function limit_ask(p_token text, p_name text) returns json
language plpgsql security definer set search_path = public as $$
declare u users;
begin
  u := _auth(p_token);
  if u.client_id is null then raise exception 'PERM'; end if;
  update clients set config = _merge(config, jsonb_build_object('ask', jsonb_build_object('at', now(), 'by', u.name, 'name', left(coalesce(p_name,''), 120)))) where id = u.client_id;
  return json_build_object('ok', true);
end $$;

-- ---------- ইউনিয়ন জমা দেওয়া ও বুঝে নেওয়া ----------
create or replace function union_hand(p_token text, p_union uuid, p_mode text, p_note text default '') returns json
language plpgsql security definer set search_path = public as $$
declare u users; c jsonb; n int;
begin
  u := _auth(p_token);
  select coalesce(config,'{}'::jsonb) into c from unions where id = p_union for update;
  if not found or not (u.role = 'admin' or p_union = any(_scope(u))) then raise exception 'SCOPE'; end if;
  select count(*) into n from entries where union_id = p_union and not deleted and coalesce(data->>'skip','') not in ('true','1');
  if p_mode in ('submit','unsubmit') then
    if u.role = 'supervisor' and not (_perm(u,'edit') or _perm(u,'head')) then raise exception 'PERM'; end if;
    if jsonb_typeof(c->'accept') = 'object' then raise exception 'LOCKED'; end if;
    if p_mode = 'submit' then c := _merge(c, jsonb_build_object('back', null, 'submit', jsonb_build_object('at', now(), 'name', u.name, 'by', u.id, 'n', n)));
    else c := c - 'submit'; end if;
  elsif u.role <> 'admin' then raise exception 'PERM';
  elsif p_mode = 'accept' then c := c || jsonb_build_object('accept', jsonb_build_object('at', now(), 'n', n));
  elsif p_mode = 'back' then c := (c - 'submit' - 'accept') || jsonb_build_object('back', jsonb_build_object('at', now(), 'note', left(coalesce(p_note,''), 500)));
  elsif p_mode = 'reopen' then c := c - 'submit' - 'accept' - 'back';
  else raise exception 'MISSING'; end if;
  update unions set config = c where id = p_union;
  return json_build_object('ok', true, 'config', c);
end $$;

-- "ঠিক আছে, দুটোই থাকবে": একই হোল্ডিংয়ে দুটো প্লেট লাগলে ওই সতর্কতা আর আসে না (p_n = কয়টা মেনে নেওয়া হলো, 0 = বাতিল)
create or replace function dup_ok(p_token text, p_union uuid, p_key text, p_n int) returns json
language plpgsql security definer set search_path = public as $$
declare u users;
begin
  u := _auth(p_token);
  if not (u.role = 'admin' or (u.role = 'supervisor' and _perm(u,'edit') and p_union = any(_scope(u)))) then raise exception 'PERM'; end if;
  update unions set config = coalesce(config,'{}'::jsonb) || jsonb_build_object('dupok',
    _merge(config->'dupok', jsonb_build_object(p_key, case when p_n > 0 then to_jsonb(p_n) else 'null'::jsonb end))) where id = p_union;
  return json_build_object('ok', true);
end $$;

-- ---------- কে কখন কী বদলেছে ----------
create or replace function _entry_diff(o entries, n entries) returns jsonb language sql stable set search_path = public as $$
  with a as (
    select (to_jsonb(o) - 'data' || (coalesce(o.data,'{}'::jsonb) - 'custom')) x, (to_jsonb(n) - 'data' || (coalesce(n.data,'{}'::jsonb) - 'custom')) y,
      coalesce(o.data->'custom','{}'::jsonb) cx, coalesce(n.data->'custom','{}'::jsonb) cy),
  k as (select key, x->key ov, y->key nv from a, lateral (select jsonb_object_keys(x) key union select jsonb_object_keys(y)) z
        where key not in ('id','rev','updated_at','updated_by','created_at','created_by','deleted','union_id','dev','skip')
        union all
        select 'c_'||key, cx->key, cy->key from a, lateral (select jsonb_object_keys(cx) key union select jsonb_object_keys(cy)) z)
  select coalesce(jsonb_object_agg(key, case when key = 'photo' then '["",""]'::jsonb else jsonb_build_array(coalesce(ov,'""'::jsonb), coalesce(nv,'""'::jsonb)) end), '{}'::jsonb)
  from k where coalesce(ov #>> '{}','') <> coalesce(nv #>> '{}','') $$;

create or replace function _entry_log() returns trigger
language plpgsql security definer set search_path = public as $$
declare d jsonb; a text; nm text;
begin
  if new.deleted is distinct from old.deleted then a := case when new.deleted then 'del' else 'restore' end; d := '{}';
  elsif new.data is distinct from old.data or (new.ward, new.holding, new.village, new.owner) is distinct from (old.ward, old.holding, old.village, old.owner) then
    a := 'edit'; d := _entry_diff(old, new);
    if d = '{}'::jsonb then return null; end if;
  else return null; end if;
  select name into nm from users where id = new.updated_by;
  insert into entry_log(entry_id, union_id, who, who_name, act, ch) values (new.id, new.union_id, new.updated_by, nm, a, d);
  return null;
end $$;
drop trigger if exists entry_log_t on entries;
create trigger entry_log_t after update on entries for each row execute function _entry_log();

create or replace function entry_history(p_token text, p_id uuid) returns json
language plpgsql security definer set search_path = public as $$
declare u users; e entries;
begin
  u := _auth(p_token);
  select * into e from entries where id = p_id;
  if not found or u.role = 'worker' or not (e.union_id = any(_scope(u))) then raise exception 'SCOPE'; end if;
  return json_build_object('at', e.created_at, 'by', (select name from users where id = e.created_by),
    'rows', (select coalesce(json_agg(json_build_object('at', l.at, 'who', l.who_name, 'act', l.act, 'ch', l.ch) order by l.id desc), '[]') from entry_log l where l.entry_id = p_id));
end $$;

create or replace function union_history(p_token text, p_union uuid) returns json
language plpgsql security definer set search_path = public as $$
declare u users;
begin
  u := _auth(p_token);
  if u.role = 'worker' or not (u.role = 'admin' or p_union = any(_scope(u))) then raise exception 'SCOPE'; end if;
  return (select coalesce(json_agg(x order by x.id desc), '[]') from (
    select l.id, l.entry_id, l.at, l.who_name who, l.act, l.ch, e.holding, e.ward, e.owner from entry_log l left join entries e on e.id = l.entry_id
    where l.union_id = p_union order by l.id desc limit 300) x);
end $$;

-- ---------- ক্লায়েন্টের হিসাব (শুধু অ্যাডমিন) ----------
create or replace function pay_list(p_token text) returns json
language plpgsql security definer set search_path = public as $$
declare u users;
begin
  u := _auth(p_token);
  if u.role <> 'admin' then raise exception 'PERM'; end if;
  return (select coalesce(json_agg(p order by p.day desc, p.created_at desc), '[]') from payments p);
end $$;
create or replace function pay_add(p_token text, p jsonb) returns json
language plpgsql security definer set search_path = public as $$
declare u users; i uuid;
begin
  u := _auth(p_token);
  if u.role <> 'admin' then raise exception 'PERM'; end if;
  if coalesce((p->>'amount')::numeric, 0) = 0 or not exists(select 1 from clients where id = (p->>'client_id')::uuid) then raise exception 'MISSING'; end if;
  insert into payments(client_id, amount, day, note) values ((p->>'client_id')::uuid, (p->>'amount')::numeric,
    coalesce(nullif(p->>'day','')::date, (now() at time zone 'Asia/Dhaka')::date), left(coalesce(p->>'note',''), 200)) returning id into i;
  return json_build_object('id', i);
end $$;
create or replace function pay_del(p_token text, p_id uuid) returns json
language plpgsql security definer set search_path = public as $$
declare u users;
begin
  u := _auth(p_token);
  if u.role <> 'admin' then raise exception 'PERM'; end if;
  delete from payments where id = p_id;
  return json_build_object('ok', true);
end $$;

-- ---------- ফোনের নাম ----------
create or replace function dev_name(p_token text, p_id uuid, p_dev text, p_name text) returns json
language plpgsql security definer set search_path = public as $$
declare u users; t users;
begin
  u := _auth(p_token);
  select * into t from users where id = coalesce(p_id, u.id);
  if not found or not (t.id = u.id or _manages(u, t)) then raise exception 'PERM'; end if;
  update users set devnames = _merge(devnames, jsonb_build_object(left(p_dev, 20), nullif(left(trim(coalesce(p_name,'')), 40), ''))) where id = t.id;
  return json_build_object('ok', true);
end $$;

revoke execute on function _accepted(uuid), _union_limit(uuid), _settings(boolean), _entry_diff(entries, entries), _entry_log() from public;
do $$ begin
  if exists(select 1 from pg_roles where rolname='anon') then
    execute 'revoke execute on function _accepted(uuid), _union_limit(uuid), _settings(boolean), _entry_diff(entries, entries), _entry_log() from anon, authenticated';
    execute 'grant execute on function settings_save(text,jsonb), client_cfg(text,uuid,jsonb), limit_ask(text,text), union_hand(text,uuid,text,text), dup_ok(text,uuid,text,int), entry_history(text,uuid), union_history(text,uuid), pay_list(text), pay_add(text,jsonb), pay_del(text,uuid), dev_name(text,uuid,text,text) to anon, authenticated';
  end if; end $$;

select _backup_day();
