create table public.cities (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  country text not null,
  created_at timestamptz not null default now()
);
create table public.neighborhoods (
  id uuid primary key default gen_random_uuid(),
  city_id uuid not null references public.cities(id) on delete cascade,
  name text not null,
  unique (city_id, name)
);
create table public.interests (
  id uuid primary key default gen_random_uuid(),
  name text not null unique
);
create table public.profiles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid unique references auth.users(id) on delete cascade,
  name text not null default '',
  avatar_url text,
  city_id uuid references public.cities(id),
  neighborhood text,
  bio text,
  onboarded boolean not null default false,
  created_at timestamptz not null default now()
);
create table public.profile_interests (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid not null references public.profiles(id) on delete cascade,
  interest_id uuid not null references public.interests(id) on delete cascade,
  unique (profile_id, interest_id)
);
create table public.places (
  id uuid primary key default gen_random_uuid(),
  city_id uuid not null references public.cities(id),
  name text not null,
  location text not null,
  neighborhood text not null,
  category text not null,
  description text not null default '',
  image_url text,
  latitude double precision,
  longitude double precision,
  created_at timestamptz not null default now()
);
create table public.activities (
  id uuid primary key default gen_random_uuid(),
  city_id uuid not null references public.cities(id),
  place_id uuid references public.places(id) on delete set null,
  title text not null,
  location text not null,
  neighborhood text not null,
  category text not null,
  description text not null default '',
  image_url text,
  event_time timestamptz not null,
  created_at timestamptz not null default now()
);
create table public.activity_interests (
  id uuid primary key default gen_random_uuid(),
  activity_id uuid not null references public.activities(id) on delete cascade,
  profile_id uuid not null references public.profiles(id) on delete cascade,
  created_at timestamptz not null default now(),
  unique (activity_id, profile_id)
);
create table public.place_interests (
  id uuid primary key default gen_random_uuid(),
  place_id uuid not null references public.places(id) on delete cascade,
  profile_id uuid not null references public.profiles(id) on delete cascade,
  created_at timestamptz not null default now(),
  unique (place_id, profile_id)
);
create table public.saved_activities (
  id uuid primary key default gen_random_uuid(),
  activity_id uuid not null references public.activities(id) on delete cascade,
  profile_id uuid not null references public.profiles(id) on delete cascade,
  created_at timestamptz not null default now(),
  unique (activity_id, profile_id)
);
create table public.saved_places (
  id uuid primary key default gen_random_uuid(),
  place_id uuid not null references public.places(id) on delete cascade,
  profile_id uuid not null references public.profiles(id) on delete cascade,
  created_at timestamptz not null default now(),
  unique (place_id, profile_id)
);

grant select on public.cities, public.neighborhoods, public.interests, public.places, public.activities to anon, authenticated;
grant select, update on public.profiles to authenticated;
grant select, insert, delete on public.profile_interests, public.activity_interests, public.place_interests, public.saved_activities, public.saved_places to authenticated;
grant all on public.cities, public.neighborhoods, public.interests, public.places, public.activities, public.profiles, public.profile_interests, public.activity_interests, public.place_interests, public.saved_activities, public.saved_places to service_role;

alter table public.cities enable row level security;
alter table public.neighborhoods enable row level security;
alter table public.interests enable row level security;
alter table public.places enable row level security;
alter table public.activities enable row level security;
alter table public.profiles enable row level security;
alter table public.profile_interests enable row level security;
alter table public.activity_interests enable row level security;
alter table public.place_interests enable row level security;
alter table public.saved_activities enable row level security;
alter table public.saved_places enable row level security;

create or replace function public.my_profile_id()
returns uuid language sql stable security definer set search_path = public
as $$ select id from public.profiles where user_id = auth.uid() $$;

create policy "public read" on public.cities for select using (true);
create policy "public read" on public.neighborhoods for select using (true);
create policy "public read" on public.interests for select using (true);
create policy "public read" on public.places for select using (true);
create policy "public read" on public.activities for select using (true);
create policy "members read profiles" on public.profiles for select to authenticated using (true);
create policy "own profile update" on public.profiles for update to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());

create policy "members read" on public.profile_interests for select to authenticated using (true);
create policy "own insert" on public.profile_interests for insert to authenticated with check (profile_id = public.my_profile_id());
create policy "own delete" on public.profile_interests for delete to authenticated using (profile_id = public.my_profile_id());
create policy "members read" on public.activity_interests for select to authenticated using (true);
create policy "own insert" on public.activity_interests for insert to authenticated with check (profile_id = public.my_profile_id());
create policy "own delete" on public.activity_interests for delete to authenticated using (profile_id = public.my_profile_id());
create policy "members read" on public.place_interests for select to authenticated using (true);
create policy "own insert" on public.place_interests for insert to authenticated with check (profile_id = public.my_profile_id());
create policy "own delete" on public.place_interests for delete to authenticated using (profile_id = public.my_profile_id());
create policy "own read" on public.saved_activities for select to authenticated using (profile_id = public.my_profile_id());
create policy "own insert" on public.saved_activities for insert to authenticated with check (profile_id = public.my_profile_id());
create policy "own delete" on public.saved_activities for delete to authenticated using (profile_id = public.my_profile_id());
create policy "own read" on public.saved_places for select to authenticated using (profile_id = public.my_profile_id());
create policy "own insert" on public.saved_places for insert to authenticated with check (profile_id = public.my_profile_id());
create policy "own delete" on public.saved_places for delete to authenticated using (profile_id = public.my_profile_id());

create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public
as $$
begin
  insert into public.profiles (user_id, name, city_id)
  values (new.id, coalesce(new.raw_user_meta_data->>'name', split_part(new.email, '@', 1)),
          (select id from public.cities where slug = 'lagos'));
  return new;
end; $$;
create trigger on_auth_user_created after insert on auth.users
for each row execute function public.handle_new_user();

-- Seed
insert into public.cities (id, name, slug, country) values
 ('00000000-0000-0000-0000-000000000001','Lagos','lagos','Nigeria');
insert into public.neighborhoods (city_id, name)
select '00000000-0000-0000-0000-000000000001', n from unnest(array['Lagos Island','Yaba','Lekki','Surulere','Ikeja','Victoria Island','Ikoyi','Ajah','Gbagada']) n;
insert into public.interests (name) values
 ('Art'),('Music'),('Food'),('Fitness'),('Culture'),('Photography'),('Fashion'),('Travel'),('Technology'),('Nightlife');

insert into public.places (id, city_id, name, location, neighborhood, category, description, image_url, latitude, longitude) values
 ('10000000-0000-0000-0000-000000000001','00000000-0000-0000-0000-000000000001','Nike Art Gallery','Lekki Phase 1','Lekki','Art','Five floors of Nigerian art — painting, textile, sculpture and adire — collected by Nike Davies-Okundaye. Easy to lose an afternoon here.','nike-gallery',6.4433,3.4746),
 ('10000000-0000-0000-0000-000000000002','00000000-0000-0000-0000-000000000001','Freedom Park','Broad Street','Lagos Island','Culture','A former colonial prison turned open-air cultural space. Concerts, poetry nights, art fairs and good food under the trees.','freedom-park',6.4512,3.3940),
 ('10000000-0000-0000-0000-000000000003','00000000-0000-0000-0000-000000000001','CcHUB','Herbert Macaulay Way','Yaba','Creative','The heart of Yaba''s tech and creative scene. Talks, workshops and a café where half of Lagos startups were sketched out.','cchub',6.5095,3.3711),
 ('10000000-0000-0000-0000-000000000004','00000000-0000-0000-0000-000000000001','Lekki Conservation Centre','Lekki-Epe Expressway','Lekki','Nature','Mangrove forest, monkeys and the longest canopy walkway in Africa. Go early, wear good shoes.','lekki-conservation',6.4416,3.5359);

insert into public.activities (id, city_id, place_id, title, location, neighborhood, category, description, image_url, event_time) values
 ('20000000-0000-0000-0000-000000000001','00000000-0000-0000-0000-000000000001','10000000-0000-0000-0000-000000000002','Photography Walk','Freedom Park & Broad Street','Lagos Island','Art','A casual photography walk for people interested in discovering Lagos, taking photos, and meeting other creatives. Bring any camera — phones welcome.','photo-walk', date_trunc('week', now()) + interval '5 days 16 hours'),
 ('20000000-0000-0000-0000-000000000002','00000000-0000-0000-0000-000000000001','10000000-0000-0000-0000-000000000003','Open Mic Night','CcHUB rooftop','Yaba','Music','Poets, singers and first-timers share the mic. Sign up at the door for a five-minute slot, or just come and listen.','open-mic', date_trunc('week', now()) + interval '4 days 20 hours'),
 ('20000000-0000-0000-0000-000000000003','00000000-0000-0000-0000-000000000001',null,'Sunday Community Run','Lekki–Ikoyi Link Bridge','Lekki','Fitness','An easy 5K across the bridge and back at a conversational pace. All levels. Zobo and stretching after.','community-run', date_trunc('week', now()) + interval '6 days 7 hours'),
 ('20000000-0000-0000-0000-000000000004','00000000-0000-0000-0000-000000000001','10000000-0000-0000-0000-000000000001','Adire Workshop','Nike Art Gallery','Lekki','Culture','Learn indigo resist-dyeing from the gallery''s artisans. You leave with your own piece of cloth.','nike-gallery', date_trunc('week', now()) + interval '5 days 11 hours'),
 ('20000000-0000-0000-0000-000000000005','00000000-0000-0000-0000-000000000001',null,'Suya Crawl','Allen Avenue','Ikeja','Food','Four spots, one evening, strong opinions. We rank them together at the end.','suya', date_trunc('week', now()) + interval '4 days 19 hours');

insert into public.profiles (id, name, neighborhood, city_id, bio, avatar_url, onboarded) values
 ('30000000-0000-0000-0000-000000000001','Tobi','Yaba','00000000-0000-0000-0000-000000000001','Shoots film on weekends. Always looking for new corners of the mainland.','tobi',true),
 ('30000000-0000-0000-0000-000000000002','Mariam','Surulere','00000000-0000-0000-0000-000000000001','Will travel across Lagos for good amala and live music.','mariam',true),
 ('30000000-0000-0000-0000-000000000003','Chidi','Lekki','00000000-0000-0000-0000-000000000001','Morning runner, evening gallery-goer.','chidi',true),
 ('30000000-0000-0000-0000-000000000004','Amaka','Ikoyi','00000000-0000-0000-0000-000000000001','Fashion student. Collecting adire and stories.','amaka',true),
 ('30000000-0000-0000-0000-000000000005','Seyi','Lagos Island','00000000-0000-0000-0000-000000000001','Architecture nerd. Ask me about Brazilian houses on the Island.','seyi',true),
 ('30000000-0000-0000-0000-000000000006','Zainab','Ikeja','00000000-0000-0000-0000-000000000001','Product designer, new to Lagos. Show me around?','zainab',true);

insert into public.profile_interests (profile_id, interest_id)
select p.pid::uuid, i.id from (values
 ('30000000-0000-0000-0000-000000000001','Photography'),('30000000-0000-0000-0000-000000000001','Fashion'),('30000000-0000-0000-0000-000000000001','Art'),
 ('30000000-0000-0000-0000-000000000002','Music'),('30000000-0000-0000-0000-000000000002','Food'),('30000000-0000-0000-0000-000000000002','Culture'),
 ('30000000-0000-0000-0000-000000000003','Fitness'),('30000000-0000-0000-0000-000000000003','Art'),('30000000-0000-0000-0000-000000000003','Travel'),
 ('30000000-0000-0000-0000-000000000004','Fashion'),('30000000-0000-0000-0000-000000000004','Culture'),('30000000-0000-0000-0000-000000000004','Art'),
 ('30000000-0000-0000-0000-000000000005','Photography'),('30000000-0000-0000-0000-000000000005','Culture'),('30000000-0000-0000-0000-000000000005','Travel'),
 ('30000000-0000-0000-0000-000000000006','Technology'),('30000000-0000-0000-0000-000000000006','Music'),('30000000-0000-0000-0000-000000000006','Photography')
) as p(pid, iname) join public.interests i on i.name = p.iname;

insert into public.activity_interests (activity_id, profile_id) values
 ('20000000-0000-0000-0000-000000000001','30000000-0000-0000-0000-000000000001'),
 ('20000000-0000-0000-0000-000000000001','30000000-0000-0000-0000-000000000005'),
 ('20000000-0000-0000-0000-000000000001','30000000-0000-0000-0000-000000000006'),
 ('20000000-0000-0000-0000-000000000001','30000000-0000-0000-0000-000000000004'),
 ('20000000-0000-0000-0000-000000000002','30000000-0000-0000-0000-000000000002'),
 ('20000000-0000-0000-0000-000000000002','30000000-0000-0000-0000-000000000006'),
 ('20000000-0000-0000-0000-000000000003','30000000-0000-0000-0000-000000000003'),
 ('20000000-0000-0000-0000-000000000004','30000000-0000-0000-0000-000000000004'),
 ('20000000-0000-0000-0000-000000000004','30000000-0000-0000-0000-000000000003'),
 ('20000000-0000-0000-0000-000000000005','30000000-0000-0000-0000-000000000002');

insert into public.place_interests (place_id, profile_id) values
 ('10000000-0000-0000-0000-000000000001','30000000-0000-0000-0000-000000000003'),
 ('10000000-0000-0000-0000-000000000001','30000000-0000-0000-0000-000000000004'),
 ('10000000-0000-0000-0000-000000000002','30000000-0000-0000-0000-000000000002'),
 ('10000000-0000-0000-0000-000000000002','30000000-0000-0000-0000-000000000005'),
 ('10000000-0000-0000-0000-000000000003','30000000-0000-0000-0000-000000000006'),
 ('10000000-0000-0000-0000-000000000003','30000000-0000-0000-0000-000000000001'),
 ('10000000-0000-0000-0000-000000000004','30000000-0000-0000-0000-000000000003');