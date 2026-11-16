DROP POLICY IF EXISTS "public read" ON public.cities;
CREATE POLICY "signed-in read" ON public.cities FOR SELECT TO authenticated USING (true);
REVOKE SELECT ON public.cities FROM anon;

DROP POLICY IF EXISTS "public read" ON public.neighborhoods;
CREATE POLICY "signed-in read" ON public.neighborhoods FOR SELECT TO authenticated USING (true);
REVOKE SELECT ON public.neighborhoods FROM anon;

DROP POLICY IF EXISTS "public read" ON public.interests;
CREATE POLICY "signed-in read" ON public.interests FOR SELECT TO authenticated USING (true);
REVOKE SELECT ON public.interests FROM anon;

DROP POLICY IF EXISTS "public read" ON public.places;
CREATE POLICY "signed-in read" ON public.places FOR SELECT TO authenticated USING (true);
REVOKE SELECT ON public.places FROM anon;

DROP POLICY IF EXISTS "public read" ON public.activities;
CREATE POLICY "signed-in read" ON public.activities FOR SELECT TO authenticated USING (true);
REVOKE SELECT ON public.activities FROM anon;

DROP POLICY IF EXISTS "members read profiles" ON public.profiles;
CREATE POLICY "members read onboarded profiles" ON public.profiles FOR SELECT TO authenticated USING (user_id = auth.uid() OR onboarded = true);

DROP POLICY IF EXISTS "members read" ON public.profile_interests;
CREATE POLICY "members read visible profiles interests" ON public.profile_interests FOR SELECT TO authenticated USING (
  profile_id = public.my_profile_id()
  OR EXISTS (
    SELECT 1 FROM public.profiles p
    WHERE p.id = profile_interests.profile_id
      AND p.onboarded = true
  )
);

DROP POLICY IF EXISTS "members read" ON public.activity_interests;
CREATE POLICY "members read visible profiles activity interests" ON public.activity_interests FOR SELECT TO authenticated USING (
  profile_id = public.my_profile_id()
  OR EXISTS (
    SELECT 1 FROM public.profiles p
    WHERE p.id = activity_interests.profile_id
      AND p.onboarded = true
  )
);

DROP POLICY IF EXISTS "members read" ON public.place_interests;
CREATE POLICY "members read visible profiles place interests" ON public.place_interests FOR SELECT TO authenticated USING (
  profile_id = public.my_profile_id()
  OR EXISTS (
    SELECT 1 FROM public.profiles p
    WHERE p.id = place_interests.profile_id
      AND p.onboarded = true
  )
);