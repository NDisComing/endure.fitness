-- ==============================================================================
-- ENDURE FITNESS DATABASE SCHEMA (Supabase PostgreSQL)
-- ==============================================================================

-- 1. ENUMS & EXTENSIONS
create type user_role as enum ('coach', 'client');
create type booking_status as enum ('confirmed', 'cancelled', 'completed');
create type health_clearance_status as enum ('not_submitted', 'pending', 'review_required', 'cleared');
create type client_lifecycle_status as enum ('active', 'paused', 'completed');
create type payment_status_type as enum ('paid', 'outstanding');
create type tracker_status_type as enum ('completed', 'pending');

-- 2. USER PROFILES
create table public.profiles (
  id uuid references auth.users on delete cascade primary key,
  client_code text unique, -- e.g., 'EF-001'
  full_name text not null,
  role user_role default 'client' not null,
  coach_id uuid references public.profiles(id),
  phone_number text,
  coaching_duration text, -- '3 Months', '6 Months', '12 Months'
  program_start_date date,
  program_end_date date,
  health_status health_clearance_status default 'not_submitted' not null,
  client_status client_lifecycle_status default 'active' not null,
  payment_status payment_status_type default 'paid' not null,
  weekly_checkin_status tracker_status_type default 'pending' not null,
  monthly_review_status tracker_status_type default 'pending' not null,
  target_calories int default 2200,
  target_protein int default 150,
  target_carbs int default 250,
  target_fat int default 70,
  target_daily_steps int default 8000,
  weekly_training_schedule text default '3 Days — Full Body',
  injuries_notes text,
  created_at timestamptz default now()
);

-- 3. BOOKINGS & SCHEDULE
create table public.trainer_availability (
  id uuid default gen_random_uuid() primary key,
  trainer_id uuid references public.profiles(id) on delete cascade not null,
  day_of_week int not null, -- 0 = Sunday, 6 = Saturday
  start_time time not null,
  end_time time not null
);

create table public.bookings (
  id uuid default gen_random_uuid() primary key,
  client_id uuid references public.profiles(id) on delete cascade not null,
  trainer_id uuid references public.profiles(id) on delete cascade not null,
  session_type text not null, -- e.g., '1-on-1 PT', 'Assessment'
  start_time timestamptz not null,
  end_time timestamptz not null,
  status booking_status default 'confirmed' not null,
  notes text,
  created_at timestamptz default now()
);

-- 4. EXERCISES & WORKOUTS
create table public.exercises (
  id uuid default gen_random_uuid() primary key,
  title text not null,
  category text not null, -- 'Chest', 'Back', 'Legs', 'Core'
  video_url text not null,
  instructions text,
  created_at timestamptz default now()
);

create table public.assigned_workouts (
  id uuid default gen_random_uuid() primary key,
  client_id uuid references public.profiles(id) on delete cascade not null,
  title text not null,
  day_label text not null, -- e.g., 'Monday - Push'
  exercise_ids uuid[] default '{}',
  created_at timestamptz default now()
);

-- 5. MEAL LOGS & AI SCANNING
create table public.meal_logs (
  id uuid default gen_random_uuid() primary key,
  client_id uuid references public.profiles(id) on delete cascade not null,
  image_url text,
  meal_type text not null, -- 'Breakfast', 'Lunch', 'Dinner', 'Snack'
  items jsonb default '[]'::jsonb, -- AI breakdown: [{name, grams, calories, protein, carbs, fat}]
  total_calories int not null,
  total_protein int default 0,
  total_carbs int default 0,
  total_fat int default 0,
  coach_comment text,
  logged_at timestamptz default now()
);

-- 6. ROW LEVEL SECURITY (RLS)
alter table public.profiles enable row level security;
alter table public.bookings enable row level security;
alter table public.trainer_availability enable row level security;
alter table public.exercises enable row level security;
alter table public.assigned_workouts enable row level security;
alter table public.meal_logs enable row level security;

-- Public read for coach availability
create policy "Anyone can read trainer availability" on public.trainer_availability
  for select using (true);

-- Profiles: users can read & update their own profile; coaches can view assigned clients
create policy "Users can view own profile" on public.profiles
  for select to authenticated
  using ((select auth.uid()) = id or (select auth.uid()) = coach_id);

create policy "Users can update own profile" on public.profiles
  for update to authenticated
  using ((select auth.uid()) = id)
  with check ((select auth.uid()) = id);

-- Auto-create a client profile row when a new user signs up via Supabase Auth
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, full_name, role)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'full_name', split_part(new.email, '@', 1)),
    'client'
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- Clients can manage their own bookings
create policy "Users can view their own bookings" on public.bookings
  for select using (auth.uid() = client_id or auth.uid() = trainer_id);

create policy "Clients can insert bookings" on public.bookings
  for insert with check (auth.uid() = client_id);

-- Meals: client manages own, coach manages assigned clients
create policy "Clients can CRUD own meals" on public.meal_logs
  for all using (auth.uid() = client_id);

create policy "Coaches view and review assigned client meals" on public.meal_logs
  for all using (
    exists (
      select 1 from public.profiles 
      where profiles.id = meal_logs.client_id and profiles.coach_id = auth.uid()
    )
  );

-- 7. STAGE 1: CLIENT INITIAL ASSESSMENT (FORM 01)
create table public.client_assessments (
  id uuid default gen_random_uuid() primary key,
  client_id uuid references public.profiles(id) on delete cascade not null unique,
  personal_info jsonb not null default '{}'::jsonb,
  lifestyle_info jsonb not null default '{}'::jsonb,
  nutrition_info jsonb not null default '{}'::jsonb,
  fitness_info jsonb not null default '{}'::jsonb,
  sleep_recovery_info jsonb not null default '{}'::jsonb,
  health_and_goals_info jsonb not null default '{}'::jsonb,
  has_health_flags boolean default false not null,
  submitted_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- 8. STAGE 1: HEALTH SCREENING & PDPA CONSENT (FORM 02)
create table public.health_screenings (
  id uuid default gen_random_uuid() primary key,
  client_id uuid references public.profiles(id) on delete cascade not null unique,
  parq_answers jsonb not null default '{}'::jsonb,
  parq_flagged boolean default false not null,
  health_details text,
  acknowledgements jsonb not null default '{}'::jsonb,
  consent_coaching_data boolean not null default false,
  consent_health_records boolean not null default false,
  consent_private_photos boolean not null default false,
  consent_marketing_photos boolean not null default false, -- Strictly optional (Malaysia PDPA)
  clearance_status health_clearance_status default 'pending' not null,
  coach_review_notes text,
  reviewed_by uuid references public.profiles(id),
  reviewed_at timestamptz,
  submitted_at timestamptz default now()
);

alter table public.client_assessments enable row level security;
alter table public.health_screenings enable row level security;

-- Strict PDPA RLS: Clients access only their own assessment & sensitive health screening
create policy "Clients can manage own assessment" on public.client_assessments
  for all using (auth.uid() = client_id);

create policy "Coaches can view assigned client assessments" on public.client_assessments
  for select using (
    exists (
      select 1 from public.profiles
      where profiles.id = client_assessments.client_id and profiles.coach_id = auth.uid()
    )
  );

create policy "Clients can manage own health screening" on public.health_screenings
  for all using (auth.uid() = client_id);

create policy "Coaches can review assigned client health screenings" on public.health_screenings
  for all using (
    exists (
      select 1 from public.profiles
      where profiles.id = health_screenings.client_id and profiles.coach_id = auth.uid()
    )
  );

-- 9. STAGE 3: WEEKLY CHECK-IN & COACH FEEDBACK LOOP (FORM 03)
create table public.weekly_checkins (
  id uuid default gen_random_uuid() primary key,
  client_id uuid references public.profiles(id) on delete cascade not null,
  week_number int not null,
  current_weight_kg numeric(5,2) not null,
  workouts_completed int not null,
  nutrition_days_followed int not null,
  avg_daily_steps int not null,
  avg_sleep_hours text not null,
  daily_water_intake text not null,
  energy_level int not null check (energy_level between 1 and 10),
  hunger_level int not null check (hunger_level between 1 and 10),
  workout_performance int not null check (workout_performance between 1 and 10),
  nutrition_consistency int not null check (nutrition_consistency between 1 and 10),
  experienced_pain boolean default false not null,
  pain_details text,
  biggest_challenge text,
  what_went_well text,
  improve_next_week text,
  help_needed text,
  progress_photo_url text,
  meal_photo_url text,
  workout_screenshot_url text,
  coach_reviewed boolean default false not null,
  coach_issues_identified text[] default '{}',
  coach_feedback text,
  coach_adjustment_decision text, -- 'Keep Plan As-Is', 'Adjust Calories', 'Adjust Steps / Cardio', 'Modify Training'
  coach_adjustment_notes text,
  reviewed_at timestamptz,
  submitted_at timestamptz default now()
);

alter table public.weekly_checkins enable row level security;

create policy "Clients can manage own weekly checkins" on public.weekly_checkins
  for all using (auth.uid() = client_id);

create policy "Coaches can review assigned client weekly checkins" on public.weekly_checkins
  for all using (
    exists (
      select 1 from public.profiles
      where profiles.id = weekly_checkins.client_id and profiles.coach_id = auth.uid()
    )
  );

-- 10. STAGE 4: MONTHLY PROGRESS ASSESSMENT & COACH REPORT (FORM 04)
create table public.monthly_assessments (
  id uuid default gen_random_uuid() primary key,
  client_id uuid references public.profiles(id) on delete cascade not null,
  checkpoint_label text not null, -- 'Baseline (Week 1)', 'Week 4', 'Week 8', 'Week 12', etc.
  weight_kg numeric(5,2) not null,
  body_fat_pct numeric(4,1),
  skeletal_muscle_kg numeric(5,2),
  waist_cm numeric(5,1),
  hip_cm numeric(5,1),
  chest_cm numeric(5,1),
  thigh_cm numeric(5,1),
  arm_cm numeric(5,1),
  photo_front_url text,
  photo_side_url text,
  photo_back_url text,
  lifestyle_progress jsonb not null default '{}'::jsonb,
  biggest_achievement text,
  improve_next_month text,
  -- Coach Monthly Review & Report Fields
  coach_reviewed boolean default false not null,
  workouts_completed_summary text, -- e.g. '11 / 12'
  nutrition_adherence_summary text,
  avg_daily_steps_summary int,
  strength_progress_summary text,
  sleep_feedback text,
  coach_monthly_feedback text,
  next_month_focus text,
  reviewed_at timestamptz,
  submitted_at timestamptz default now()
);

alter table public.monthly_assessments enable row level security;

create policy "Clients can manage own monthly assessments" on public.monthly_assessments
  for all using (auth.uid() = client_id);

create policy "Coaches can review assigned client monthly assessments" on public.monthly_assessments
  for all using (
    exists (
      select 1 from public.profiles
      where profiles.id = monthly_assessments.client_id and profiles.coach_id = auth.uid()
    )
  );

-- 11. STAGE 5: CLIENT FEEDBACK, TESTIMONIALS & RENEWAL (FORM 05)
create table public.program_reviews (
  id uuid default gen_random_uuid() primary key,
  client_id uuid references public.profiles(id) on delete cascade not null,
  completed_package text not null, -- '3 Months', '6 Months', '12 Months'
  satisfaction_score int not null check (satisfaction_score between 1 and 10),
  met_expectations text not null,
  improvements_noticed text[] default '{}',
  liked_most text,
  could_improve text,
  next_fitness_goal text,
  continue_interest text not null,
  would_recommend text not null,
  allow_public_testimonial boolean default false not null, -- Strictly voluntary
  renewal_processed boolean default false not null,
  submitted_at timestamptz default now()
);

alter table public.program_reviews enable row level security;

create policy "Clients can manage own program reviews" on public.program_reviews
  for all using (auth.uid() = client_id);

create policy "Coaches can view assigned client program reviews" on public.program_reviews
  for all using (
    exists (
      select 1 from public.profiles
      where profiles.id = program_reviews.client_id and profiles.coach_id = auth.uid()
    )
  );

-- 12. PUBLIC MARKETING ASSESSMENT LEADS FUNNEL (/assessment)
create table public.assessment_leads (
  id uuid default gen_random_uuid() primary key,
  full_name text not null,
  email text not null,
  phone text,
  primary_goal text not null,
  gender text not null,
  age int not null,
  height_cm numeric(5,1) not null,
  weight_kg numeric(5,1) not null,
  target_weight_kg numeric(5,1),
  activity_level text not null,
  training_days text not null,
  biggest_challenge text,
  preferred_duration text default '3 Months',
  blueprint jsonb not null default '{}'::jsonb,
  lead_status text default 'new' not null, -- 'new', 'contacted', 'converted'
  created_at timestamptz default now()
);

alter table public.assessment_leads enable row level security;

-- Public visitors can submit the free marketing assessment without logging in
create policy "Anyone can submit assessment lead" on public.assessment_leads
  for insert to anon, authenticated
  with check (true);

-- Only coaches can view and update marketing leads
create policy "Coaches can view and manage assessment leads" on public.assessment_leads
  for all to authenticated
  using (
    exists (
      select 1 from public.profiles
      where profiles.id = (select auth.uid()) and profiles.role = 'coach'
    )
  );

-- 13. HEVY-STYLE WORKOUT SESSIONS LOGBOOK (Client Tracking + Coach Review)
create table public.workout_sessions (
  id uuid default gen_random_uuid() primary key,
  client_id uuid references public.profiles(id) on delete cascade not null,
  client_name text not null,
  title text not null,
  duration_seconds int default 0 not null,
  total_volume_kg numeric(10,1) default 0 not null,
  total_sets int default 0 not null,
  rpe int check (rpe between 1 and 10),
  client_notes text,
  exercises jsonb not null default '[]'::jsonb,
  coach_reviewed boolean default false not null,
  coach_comment text,
  reviewed_at timestamptz,
  completed_at timestamptz default now()
);

alter table public.workout_sessions enable row level security;

create policy "Clients can manage own workout sessions" on public.workout_sessions
  for all to authenticated
  using ((select auth.uid()) = client_id)
  with check ((select auth.uid()) = client_id);

create policy "Coaches can view and review all workout sessions" on public.workout_sessions
  for all to authenticated
  using (
    exists (
      select 1 from public.profiles
      where profiles.id = (select auth.uid()) and profiles.role = 'coach'
    )
  );
