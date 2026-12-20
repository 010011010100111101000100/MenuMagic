-- MenuMagic core schema + Row Level Security. Run once in Supabase SQL Editor.
create table restaurants (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null default auth.uid() references auth.users on delete cascade,
  name text not null check (length(name) between 2 and 80),
  slug text not null unique check (slug ~ '^[a-z0-9-]{3,40}$'),
  description text not null default '',
  theme text not null default 'minimal' check (theme in ('luxury','minimal','cafe','fastfood')),
  primary_color text not null default '#d97706' check (primary_color ~ '^#[0-9a-fA-F]{6}$'),
  currency text not null default 'NZD',
  published boolean not null default true,
  created_at timestamptz not null default now()
);
create table categories (
  id uuid primary key default gen_random_uuid(),
  restaurant_id uuid not null references restaurants on delete cascade,
  name text not null check (length(name) between 1 and 60),
  position int not null default 0
);
create table products (
  id uuid primary key default gen_random_uuid(),
  restaurant_id uuid not null references restaurants on delete cascade,
  category_id uuid references categories on delete set null,
  name text not null check (length(name) between 1 and 80),
  description text not null default '',
  price numeric(10,2) not null check (price >= 0),
  available boolean not null default true,
  created_at timestamptz not null default now()
);
create table orders (
  id uuid primary key default gen_random_uuid(),
  restaurant_id uuid not null references restaurants on delete cascade,
  customer_name text not null, customer_phone text not null default '',
  order_type text not null check (order_type in ('pickup','dine_in')),
  table_number text, notes text not null default '',
  total numeric(10,2) not null default 0,
  status text not null default 'new' check (status in ('new','accepted','preparing','ready','completed','cancelled')),
  payment_method text not null default 'pay_at_counter',
  created_at timestamptz not null default now()
);
create table order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references orders on delete cascade,
  product_name text not null, unit_price numeric(10,2) not null, qty int not null check (qty between 1 and 50)
);
create index on categories (restaurant_id); create index on products (restaurant_id);
create index on orders (restaurant_id, created_at desc); create index on order_items (order_id);

create function is_owner(rid uuid) returns boolean language sql security definer stable set search_path = public
as $$ select exists (select 1 from restaurants where id = rid and owner_id = auth.uid()) $$;

alter table restaurants enable row level security; alter table categories enable row level security;
alter table products enable row level security; alter table orders enable row level security;
alter table order_items enable row level security;

create policy r_read on restaurants for select using (published or owner_id = auth.uid());
create policy r_ins on restaurants for insert with check (owner_id = auth.uid());
create policy r_upd on restaurants for update using (owner_id = auth.uid());
create policy r_del on restaurants for delete using (owner_id = auth.uid());

create policy c_read on categories for select using (exists (select 1 from restaurants r where r.id = restaurant_id and r.published) or is_owner(restaurant_id));
create policy c_all on categories for all using (is_owner(restaurant_id)) with check (is_owner(restaurant_id));
create policy p_read on products for select using (exists (select 1 from restaurants r where r.id = restaurant_id and r.published) or is_owner(restaurant_id));
create policy p_all on products for all using (is_owner(restaurant_id)) with check (is_owner(restaurant_id));

-- Orders: only the owner can read/update. Customers insert ONLY through place_order().
create policy o_read on orders for select using (is_owner(restaurant_id));
create policy o_upd on orders for update using (is_owner(restaurant_id));
create policy oi_read on order_items for select using (exists (select 1 from orders o where o.id = order_id and is_owner(o.restaurant_id)));

-- Prices are recalculated on the server from the products table; the browser's totals are never trusted.
create function place_order(p_slug text, p_name text, p_phone text, p_type text, p_table text, p_notes text, p_items jsonb)
returns uuid language plpgsql security definer set search_path = public as $$
declare r restaurants; oid uuid; tot numeric := 0; it jsonb; p products; q int;
begin
  select * into r from restaurants where slug = p_slug and published;
  if not found then raise exception 'Restaurant not found'; end if;
  if length(trim(coalesce(p_name,''))) = 0 or jsonb_typeof(p_items) <> 'array' or jsonb_array_length(p_items) = 0 then raise exception 'Please enter your name and add items'; end if;
  insert into orders (restaurant_id, customer_name, customer_phone, order_type, table_number, notes)
    values (r.id, left(p_name,80), left(coalesce(p_phone,''),30), p_type, left(p_table,20), left(coalesce(p_notes,''),500)) returning id into oid;
  for it in select * from jsonb_array_elements(p_items) loop
    q := (it->>'qty')::int;
    select * into p from products where id = (it->>'id')::uuid and restaurant_id = r.id and available;
    if not found or q not between 1 and 50 then raise exception 'An item is no longer available'; end if;
    insert into order_items (order_id, product_name, unit_price, qty) values (oid, p.name, p.price, q);
    tot := tot + p.price * q;
  end loop;
  update orders set total = tot where id = oid;
  return oid;
end $$;
grant execute on function place_order to anon, authenticated;
