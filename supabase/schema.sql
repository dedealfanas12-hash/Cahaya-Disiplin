create table public.activities(id uuid primary key default gen_random_uuid(),user_id uuid not null default auth.uid() references auth.users on delete cascade,
 week int not null check(week in(1,2)),day int check(day between 0 and 6),start_time text not null,end_time text not null,title text not null,category text not null);
create table public.checks(id uuid primary key default gen_random_uuid(),user_id uuid not null default auth.uid() references auth.users on delete cascade,
 date date not null,item text not null,title text not null,category text not null,unique(user_id,date,item));
create table public.notes(id uuid primary key default gen_random_uuid(),user_id uuid not null default auth.uid() references auth.users on delete cascade,
 date date not null,type text not null,content text not null,created_at timestamptz default now());
create table public.settings(user_id uuid primary key default auth.uid() references auth.users on delete cascade,anchor date not null);
do $$ declare t text; begin foreach t in array array['activities','checks','notes','settings'] loop
 execute format('alter table public.%I enable row level security',t);
 execute format('create policy own on public.%I for all to authenticated using (auth.uid()=user_id) with check (auth.uid()=user_id)',t);
 execute format('grant select,insert,update,delete on public.%I to authenticated',t);
end loop; end $$;
