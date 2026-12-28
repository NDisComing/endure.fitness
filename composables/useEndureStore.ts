import { ref, computed } from 'vue'

export const MOCK_DEMO_EMAILS = ['client.test@email.com', 'coach.test@email.com']

export const isMockDemoAccount = (email?: string | null): boolean => {
  if (!email) return false
  return MOCK_DEMO_EMAILS.includes(email.trim().toLowerCase())
}

// Local calendar YYYY-MM-DD key so daily intake resets accurately at local midnight (e.g. MYT)
export const getLocalDateKey = (dateInput: Date | string = new Date()): string => {
  const d = typeof dateInput === 'string' ? new Date(dateInput) : dateInput
  if (isNaN(d.getTime())) return new Date().toLocaleDateString('en-CA')
  const year = d.getFullYear()
  const month = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

export type HealthClearanceStatus = 'not_submitted' | 'pending' | 'review_required' | 'cleared'
export type CoachingDuration = '3 Months' | '6 Months' | '12 Months'
export type ClientLifecycleStatus = 'Active' | 'Paused' | 'Completed'
export type PaymentStatus = 'Paid' | 'Outstanding'
export type TrackerStatus = 'Completed' | 'Pending'

export interface ProgramPhase {
  phaseNumber: number
  title: string
  periodLabel: string
  startWeek: number
  endWeek: number
  goal: string
  focusPoints: string[]
}

export interface ProgramTemplate {
  duration: CoachingDuration
  totalWeeks: number
  summary: string
  phases: ProgramPhase[]
}

export const PROGRAM_TEMPLATES: Record<CoachingDuration, ProgramTemplate> = {
  '3 Months': {
    duration: '3 Months',
    totalWeeks: 12,
    summary: 'Habit building, initial fat loss & body recomposition',
    phases: [
      {
        phaseNumber: 1,
        title: 'Phase 1 — Foundation',
        periodLabel: 'Week 1–4',
        startWeek: 1,
        endWeek: 4,
        goal: 'Build sustainable nutrition and exercise habits.',
        focusPoints: [
          'Initial Assessment & Baseline Data',
          'Establish Calories, Protein & Nutrition Targets',
          'Introduce Strength Training & Form',
          'Establish Daily Step Target & Weekly Check-ins'
        ]
      },
      {
        phaseNumber: 2,
        title: 'Phase 2 — Fat Loss & Progression',
        periodLabel: 'Week 5–8',
        startWeek: 5,
        endWeek: 8,
        goal: 'Optimise training & nutrition based on real progress.',
        focusPoints: [
          'Review Weight Trends & Nutrition Adherence',
          'Progressive Overload in Strength Training',
          'Adjust Calories Only If Justified',
          'Review Cardio, Daily Steps & Month 1 Assessment'
        ]
      },
      {
        phaseNumber: 3,
        title: 'Phase 3 — Optimisation',
        periodLabel: 'Week 9–12',
        startWeek: 9,
        endWeek: 12,
        goal: 'Consolidate results and plan the next 12 weeks.',
        focusPoints: [
          'Review Overall Progress & Improve Performance',
          'Address Remaining Weaknesses',
          'Reassess Nutrition & Final Body Assessment',
          'Map Out Next 12-Week Phase'
        ]
      }
    ]
  },
  '6 Months': {
    duration: '6 Months',
    totalWeeks: 24,
    summary: 'Medium-to-long-term fat loss, fitness & lifestyle upgrade',
    phases: [
      {
        phaseNumber: 1,
        title: 'Month 1 — Foundation',
        periodLabel: 'Week 1–4',
        startWeek: 1,
        endWeek: 4,
        goal: 'Assessment, eating habits, training fundamentals & daily steps.',
        focusPoints: ['Baseline Assessment', 'Nutrition Habit Setup', 'Movement Foundation', 'Daily Activity Baseline']
      },
      {
        phaseNumber: 2,
        title: 'Month 2 — Fat Loss Development',
        periodLabel: 'Week 5–8',
        startWeek: 5,
        endWeek: 8,
        goal: 'Establish a sustainable calorie deficit & consistent routine.',
        focusPoints: ['Personalised Calorie Deficit', 'Consistent Weekly Training', 'Protein & Portion Consistency']
      },
      {
        phaseNumber: 3,
        title: 'Month 3 — Progress Review',
        periodLabel: 'Week 9–12',
        startWeek: 9,
        endWeek: 12,
        goal: 'Evaluate 90-day body changes, strength, measurements & adherence.',
        focusPoints: ['3-Month Body & Measurement Review', 'Strength Benchmarks', 'Adherence & Recovery Audit']
      },
      {
        phaseNumber: 4,
        title: 'Month 4 — Progressive Training',
        periodLabel: 'Week 13–16',
        startWeek: 13,
        endWeek: 16,
        goal: 'Optimise training intensity, volume & daily activity.',
        focusPoints: ['Progressive Overload Upgrade', 'Volume & Intensity Tuning', 'Step & Cardio Optimisation']
      },
      {
        phaseNumber: 5,
        title: 'Month 5 — Body Composition',
        periodLabel: 'Week 17–20',
        startWeek: 17,
        endWeek: 20,
        goal: 'Refine body composition while preserving lean muscle & stamina.',
        focusPoints: ['Muscle Retention Focus', 'Conditioning & Performance', 'Fine-Tuned Macro Targets']
      },
      {
        phaseNumber: 6,
        title: 'Month 6 — Maintenance & Evaluation',
        periodLabel: 'Week 21–24',
        startWeek: 21,
        endWeek: 24,
        goal: 'Reassess data, build eating autonomy & lock in maintenance.',
        focusPoints: ['6-Month Final Assessment', 'Autonomous Nutrition Habits', 'Long-Term Maintenance Plan']
      }
    ]
  },
  '12 Months': {
    duration: '12 Months',
    totalWeeks: 52,
    summary: 'Full-year transformation, recomp & sustainable maintenance',
    phases: [
      {
        phaseNumber: 1,
        title: 'Phase 1 — Foundation & Fat Loss',
        periodLabel: 'Month 1–3 (Wk 1–12)',
        startWeek: 1,
        endWeek: 12,
        goal: 'Build core habits and initiate steady fat loss.',
        focusPoints: ['Initial Assessment & Habits', 'Foundational Strength', 'Sustainable Deficit & Steps']
      },
      {
        phaseNumber: 2,
        title: 'Phase 2 — Progressive Fat Loss',
        periodLabel: 'Month 4–6 (Wk 13–24)',
        startWeek: 13,
        endWeek: 24,
        goal: 'Continue fat loss with planned adjustments & recovery checks.',
        focusPoints: ['Progressive Overload', 'Diet Break / Refeed If Needed', '6-Month Comprehensive Review']
      },
      {
        phaseNumber: 3,
        title: 'Phase 3 — Body Recomposition & Strength',
        periodLabel: 'Month 7–9 (Wk 25–39)',
        startWeek: 25,
        endWeek: 39,
        goal: 'Shift from pure deficit toward lean muscle & strength gains.',
        focusPoints: ['Maintenance / Slight Surplus Transition', 'Hypertrophy & Strength Progression', 'Performance Milestones']
      },
      {
        phaseNumber: 4,
        title: 'Phase 4 — Maintenance & Long-Term Lifestyle',
        periodLabel: 'Month 10–12 (Wk 40–52)',
        startWeek: 40,
        endWeek: 52,
        goal: 'Sustain results effortlessly for life without permanent dieting.',
        focusPoints: ['Maintenance Calories Mastery', 'Flexible Lifestyle Nutrition', 'Annual Review & Next Year Plan']
      }
    ]
  }
}

export interface Profile {
  id: string
  client_code?: string
  full_name: string
  role: 'coach' | 'client'
  coach_id?: string
  phone_number?: string
  coaching_duration?: CoachingDuration
  program_start_date?: string
  program_end_date?: string
  health_status?: HealthClearanceStatus
  client_status?: ClientLifecycleStatus
  payment_status?: PaymentStatus
  weekly_checkin_status?: TrackerStatus
  monthly_review_status?: TrackerStatus
  target_calories: number
  target_protein: number
  target_carbs: number
  target_fat: number
  target_daily_steps?: number
  weekly_training_schedule?: string
  injuries_notes?: string
  avatar_url?: string
  membership_tier?: string
  adherence_rate?: number
  created_at?: string
}

export interface ClientAssessment {
  client_id: string
  submitted_at: string
  personal: {
    full_name: string
    gender: string
    dob: string
    age: number | null
    height_cm: number | null
    weight_kg: number | null
    email: string
    phone: string
    occupation: string
    working_schedule: string
    nationality: string
    preferred_language: string
    referral_source: string
    waist_cm: number | null
    hip_cm: number | null
    body_fat_pct: number | null
    skeletal_muscle_kg: number | null
    visceral_fat_level: number | null
    has_inbody: 'Yes' | 'No'
  }
  lifestyle: {
    wake_time: string
    bed_time: string
    sleep_hours: string
    activity_level: string
    sitting_hours: string
    walks_regularly: 'Yes' | 'No'
    daily_steps: string
    uses_tracker: 'Yes' | 'No'
    stress_level: number
    energy_level: number
    travel_frequency: string
    challenges: string[]
  }
  nutrition: {
    meals_per_day: string
    eats_breakfast: 'Yes' | 'No' | 'Sometimes'
    first_meal_time: string
    eat_out_frequency: string
    fast_food_frequency: string
    sugary_drinks_frequency: string
    water_intake: string
    tracks_calories: 'Yes' | 'No'
    tracks_protein: 'Yes' | 'No'
    food_allergies: string
    food_intolerances: string
    dietary_patterns: string[]
    supplements: string
    challenges: string[]
    food_record_breakfast: string
    food_record_lunch: string
    food_record_dinner: string
    food_record_snacks: string
    food_record_drinks: string
  }
  fitness: {
    exercised_before: 'Yes' | 'No'
    exercise_duration_history: string
    current_exercise_types: string[]
    current_days_per_week: string
    current_session_length: string
    does_strength: 'Yes' | 'No'
    does_cardio: 'Yes' | 'No'
    has_gym_access: 'Yes' | 'No'
    available_equipment: string[]
    realistic_days_per_week: string
    realistic_time_per_workout: string
    enjoyed_exercises: string[]
    disliked_exercises: string
    consistency_barriers: string[]
  }
  sleep_recovery: {
    sleep_hours: string
    sleep_quality: number
    wakes_at_night: 'Yes' | 'No'
    feels_refreshed: 'Yes' | 'No' | 'Sometimes'
    tired_frequency: string
    stress_frequency: number
    has_rest_days: 'Yes' | 'No'
    rest_days_per_week: string
    recovery_time: string
    frequent_soreness: 'Yes' | 'No'
    recovery_challenges: string[]
  }
  health_and_goals: {
    medical_conditions: 'Yes' | 'No'
    heart_history: 'Yes' | 'No'
    blood_pressure: 'Yes' | 'No'
    diabetes: 'Yes' | 'No'
    asthma: 'Yes' | 'No'
    chest_pain_dizziness: 'Yes' | 'No'
    injuries_chronic_pain: 'Yes' | 'No'
    recent_surgery_12m: 'Yes' | 'No'
    prescribed_medication: 'Yes' | 'No'
    doctor_limit_exercise: 'Yes' | 'No'
    pregnant_postpartum: 'Yes' | 'No' | 'Not applicable'
    health_notes: string
    primary_goal: string
    target_weight_kg: number | null
    desired_body_fat_pct: number | null
    goal_why: string
    tried_losing_weight_before: 'Yes' | 'No'
    previous_methods: string
    previous_challenges: string
    preferred_duration: '3 Months' | '6 Months' | '12 Months'
    commitment_level: number
    realistic_dedication: string
    expected_support: string[]
    additional_notes: string
  }
  has_health_flags: boolean
}

export interface HealthScreening {
  client_id: string
  submitted_at: string
  parq_answers: {
    q1_heart_or_bp: 'Yes' | 'No'
    q2_chest_pain: 'Yes' | 'No'
    q3_dizziness_balance: 'Yes' | 'No'
    q4_other_chronic_condition: 'Yes' | 'No'
    q5_prescribed_meds: 'Yes' | 'No'
    q6_bone_joint_problem: 'Yes' | 'No'
    q7_doctor_supervised_only: 'Yes' | 'No'
  }
  parq_flagged: boolean
  health_details: string
  acknowledgements: {
    info_accurate: boolean
    notify_changes: boolean
    not_medical_treatment: boolean
    stop_if_symptoms: boolean
    remote_coaching_limits: boolean
    accurate_progress_reporting: boolean
  }
  consents: {
    coaching_data: boolean
    health_records: boolean
    private_progress_photos: boolean
    marketing_photos_optional: boolean
  }
  clearance_status: HealthClearanceStatus
  coach_review_notes?: string
  reviewed_at?: string
}

export interface MealItem {
  name: string
  grams: number
  calories: number
  protein: number
  carbs: number
  fat: number
}

export interface MealLog {
  id: string
  client_id: string
  client_name?: string
  client_avatar?: string
  image_url: string
  meal_type: 'Breakfast' | 'Lunch' | 'Dinner' | 'Snack'
  items: MealItem[]
  total_calories: number
  total_protein: number
  total_carbs: number
  total_fat: number
  coach_comment?: string
  is_approved?: boolean
  logged_at: string
}

export interface Booking {
  id: string
  client_id: string
  client_name: string
  client_phone?: string
  trainer_id: string
  session_type: string
  start_time: string
  end_time: string
  status: 'confirmed' | 'cancelled' | 'completed'
  notes?: string
  fitness_level?: string
  target_goal?: string
  injuries_notes?: string
  created_at: string
}

export interface Exercise {
  id: string
  title: string
  category: 'Chest' | 'Back' | 'Legs' | 'Shoulders' | 'Arms' | 'Core'
  video_url: string
  instructions: string
  form_cues: string[]
  target_sets: number
  target_reps: string
  rest_seconds: number
}

export interface AssignedWorkout {
  id: string
  client_id: string
  title: string
  day_label: string
  exercises: Exercise[]
}

export interface MetricEntry {
  id: string
  date: string
  weight_kg: number
  body_fat_percentage?: number
  notes?: string
}

export interface WeeklyCheckin {
  id: string
  client_id: string
  client_name: string
  client_code?: string
  week_number: number
  current_weight_kg: number
  workouts_completed: string
  nutrition_days_followed: string
  avg_daily_steps: number
  avg_sleep_hours: string
  daily_water_intake: string
  energy_level: number
  hunger_level: number
  workout_performance: number
  nutrition_consistency: number
  experienced_pain: 'Yes' | 'No'
  pain_details?: string
  biggest_challenge: string
  what_went_well: string
  improve_next_week: string
  help_needed: string
  progress_photo_url?: string
  meal_photo_url?: string
  workout_screenshot_url?: string
  coach_reviewed: boolean
  coach_issues_identified: string[]
  coach_feedback?: string
  coach_adjustment_decision?: 'Keep Plan As-Is' | 'Adjust Calories' | 'Adjust Steps / Cardio' | 'Modify Training'
  coach_adjustment_notes?: string
  reviewed_at?: string
  submitted_at: string
}

export interface MonthlyAssessment {
  id: string
  client_id: string
  client_name: string
  client_code?: string
  checkpoint_label: string
  weight_kg: number
  body_fat_pct?: number | null
  skeletal_muscle_kg?: number | null
  waist_cm?: number | null
  hip_cm?: number | null
  chest_cm?: number | null
  thigh_cm?: number | null
  arm_cm?: number | null
  photo_front_url?: string
  photo_side_url?: string
  photo_back_url?: string
  feel_stronger: 'Yes' | 'Somewhat' | 'No'
  stamina_improved: 'Yes' | 'Somewhat' | 'No'
  nutrition_more_consistent: 'Yes' | 'Somewhat' | 'No'
  sleep_improved: 'Yes' | 'Somewhat' | 'No'
  more_energetic: 'Yes' | 'Somewhat' | 'No'
  program_manageable: 'Yes' | 'Somewhat' | 'No'
  biggest_achievement: string
  improve_next_month: string
  // Coach's Monthly Review & Report
  coach_reviewed: boolean
  starting_weight_kg?: number
  starting_waist_cm?: number
  workouts_completed_summary?: string
  nutrition_adherence_summary?: string
  avg_daily_steps_summary?: number
  strength_progress_summary?: string
  sleep_feedback?: string
  coach_monthly_feedback?: string
  next_month_focus?: string
  reviewed_at?: string
  submitted_at: string
}

export interface ProgramReview {
  id: string
  client_id: string
  client_name: string
  client_code?: string
  completed_package: CoachingDuration
  satisfaction_score: number
  met_expectations: string
  improvements_noticed: string[]
  liked_most: string
  could_improve: string
  next_fitness_goal: string
  continue_interest: string
  would_recommend: string
  allow_public_testimonial: boolean
  renewal_processed: boolean
  submitted_at: string
}

export interface LoggedExerciseSet {
  setNum: number
  weight: number
  reps: number
  completed: boolean
}

export interface LoggedWorkoutExercise {
  exercise_id: string
  title: string
  category: string
  rest_seconds: number
  video_url?: string
  sets: LoggedExerciseSet[]
}

export interface WorkoutSessionLog {
  id: string
  client_id: string
  client_name: string
  client_code?: string
  title: string
  duration_seconds: number
  total_volume_kg: number
  total_sets: number
  rpe?: number
  client_notes?: string
  exercises: LoggedWorkoutExercise[]
  coach_reviewed: boolean
  coach_comment?: string
  reviewed_at?: string
  completed_at: string
}

// Initial Mock Seed Data
const initialCoach: Profile = {
  id: 'coach-1',
  full_name: 'Yondy',
  role: 'coach',
  phone_number: '+60 12-345 6789',
  target_calories: 2800,
  target_protein: 200,
  target_carbs: 320,
  target_fat: 80,
  avatar_url: '/images/coach-yondy.jpeg',
  injuries_notes: 'None'
}

const initialClients: Profile[] = [
  {
    id: 'client-1',
    client_code: 'EF-001',
    full_name: 'Alex Johnson',
    role: 'client',
    coach_id: 'coach-1',
    phone_number: '+60 12-234 5678',
    target_calories: 2200,
    target_protein: 160,
    target_carbs: 230,
    target_fat: 65,
    target_daily_steps: 8000,
    weekly_training_schedule: '3 Days — Full Body',
    coaching_duration: '3 Months',
    program_start_date: '2026-12-01',
    program_end_date: '2027-02-23',
    health_status: 'not_submitted',
    client_status: 'Active',
    payment_status: 'Paid',
    weekly_checkin_status: 'Pending',
    monthly_review_status: 'Pending',
    membership_tier: 'Online PT · 3 Months',
    adherence_rate: 94,
    avatar_url: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400&auto=format&fit=crop&q=80',
    injuries_notes: 'Mild right shoulder impingement; keep bench grip shoulder-width.'
  },
  {
    id: 'client-2',
    client_code: 'EF-002',
    full_name: 'Sarah Miller',
    role: 'client',
    coach_id: 'coach-1',
    phone_number: '+60 17-345 6789',
    target_calories: 1850,
    target_protein: 140,
    target_carbs: 180,
    target_fat: 55,
    target_daily_steps: 9000,
    weekly_training_schedule: '4 Days — Upper / Lower',
    coaching_duration: '6 Months',
    program_start_date: '2026-10-15',
    program_end_date: '2027-04-01',
    health_status: 'review_required',
    client_status: 'Active',
    payment_status: 'Paid',
    weekly_checkin_status: 'Completed',
    monthly_review_status: 'Pending',
    membership_tier: 'Online PT · 6 Months',
    adherence_rate: 89,
    avatar_url: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=400&auto=format&fit=crop&q=80',
    injuries_notes: 'Recovered ACL reconstruction (right knee). High knee volume monitored.'
  },
  {
    id: 'client-3',
    client_code: 'EF-003',
    full_name: 'David Ramirez',
    role: 'client',
    coach_id: 'coach-1',
    phone_number: '+60 19-456 7890',
    target_calories: 2450,
    target_protein: 175,
    target_carbs: 270,
    target_fat: 72,
    target_daily_steps: 10000,
    weekly_training_schedule: '5 Days — Individualised',
    coaching_duration: '12 Months',
    program_start_date: '2026-07-01',
    program_end_date: '2027-06-30',
    health_status: 'cleared',
    client_status: 'Active',
    payment_status: 'Outstanding',
    weekly_checkin_status: 'Completed',
    monthly_review_status: 'Completed',
    membership_tier: 'Online PT · 12 Months',
    adherence_rate: 82,
    avatar_url: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=400&auto=format&fit=crop&q=80',
    injuries_notes: 'Tight hip flexors, needs 10m dynamic stretch warmup before squats.'
  }
]

const initialExercises: Exercise[] = [
  {
    id: 'ex-1',
    title: 'Incline Dumbbell Press',
    category: 'Chest',
    video_url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4',
    instructions: 'Set bench to 30 degrees. Retract shoulder blades, lower dumbbells with elbows at 45-degree angle until hands reach chest level, drive upward focusing on clavicular pectoralis.',
    form_cues: ['Keep wrists stacked above elbows', 'Drive feet into floor', 'Avoid flaring elbows 90°'],
    target_sets: 4,
    target_reps: '8 - 10 reps',
    rest_seconds: 90
  },
  {
    id: 'ex-2',
    title: 'Romanian Deadlift (RDL)',
    category: 'Legs',
    video_url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerEscapes.mp4',
    instructions: 'Hold barbell with overhand grip at thighs. Hinge back at hips with soft knees while keeping bar close to shins. Stop when hamstrings are fully loaded, squeeze glutes to stand.',
    form_cues: ['Push hips straight back like closing a car door', 'Maintain neutral spine', 'Lats engaged & packed down'],
    target_sets: 4,
    target_reps: '8 - 10 reps',
    rest_seconds: 120
  },
  {
    id: 'ex-3',
    title: 'Seated Cable Row',
    category: 'Back',
    video_url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerFun.mp4',
    instructions: 'Sit tall with slight knee bend. Pull V-bar handle into lower sternum, depressing shoulders and driving elbows straight back into back pockets.',
    form_cues: ['Pause 1s at peak contraction', 'Do not hyperextend lower back', 'Control the 2s eccentric release'],
    target_sets: 3,
    target_reps: '10 - 12 reps',
    rest_seconds: 75
  },
  {
    id: 'ex-4',
    title: 'Dumbbell Lateral Raise',
    category: 'Shoulders',
    video_url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerJoyBlazes.mp4',
    instructions: 'Stand with slight forward torso tilt. Raise dumbbells out to sides leading with lateral deltoids and elbows until parallel with floor.',
    form_cues: ['Pour water motion with hands', 'Do not shrug neck or traps', 'Control descent without swinging'],
    target_sets: 4,
    target_reps: '12 - 15 reps',
    rest_seconds: 60
  },
  {
    id: 'ex-5',
    title: 'Barbell Back Squat',
    category: 'Legs',
    video_url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerMeltdowns.mp4',
    instructions: 'Place bar across mid-traps, brace core with Valsalva maneuver, break at hips and knees concurrently, sink past parallel, drive up forcefully spreading the floor.',
    form_cues: ['360-degree abdominal brace', 'Knees track over 2nd and 3rd toes', 'Chest upright through sticking point'],
    target_sets: 4,
    target_reps: '6 - 8 reps',
    rest_seconds: 150
  }
]

// Global reactive state
const currentRole = ref<'client' | 'coach'>('client')
const activeClientId = ref<string>('client-1')
const isDemoAccount = ref<boolean>(true)
const activeUserEmail = ref<string>('')
const clientsList = ref<Profile[]>(initialClients)
const exercisesList = ref<Exercise[]>(initialExercises)

// Stage 1: Assessments & Health Screenings (persisted to localStorage on client)
const STORAGE_ASSESSMENTS_KEY = 'endure_stage1_assessments_v1'
const STORAGE_SCREENINGS_KEY = 'endure_stage1_screenings_v1'
const STORAGE_CLIENTS_KEY = 'endure_stage2_clients_v1'
const STORAGE_CHECKINS_KEY = 'endure_stage3_checkins_v1'
const STORAGE_MONTHLY_KEY = 'endure_stage4_monthly_v1'
const STORAGE_REVIEWS_KEY = 'endure_stage5_reviews_v1'
const STORAGE_WORKOUT_SESSIONS_KEY = 'endure_workout_sessions_v1'

const loadFromStorage = <T>(key: string, fallback: T): T => {
  if (typeof window === 'undefined') return fallback
  try {
    const raw = localStorage.getItem(key)
    return raw ? JSON.parse(raw) : fallback
  } catch {
    return fallback
  }
}

const persistClients = () => {
  if (typeof window !== 'undefined' && isDemoAccount.value) {
    localStorage.setItem(STORAGE_CLIENTS_KEY, JSON.stringify(clientsList.value))
  }
}

const savedClients = loadFromStorage<Profile[] | null>(STORAGE_CLIENTS_KEY, null)
if (savedClients && savedClients.length > 0) {
  clientsList.value = savedClients
}

const assessmentsMap = ref<Record<string, ClientAssessment>>(
  loadFromStorage<Record<string, ClientAssessment>>(STORAGE_ASSESSMENTS_KEY, {})
)
const healthScreeningsMap = ref<Record<string, HealthScreening>>(
  loadFromStorage<Record<string, HealthScreening>>(STORAGE_SCREENINGS_KEY, {})
)

// Sync stored health statuses onto initial clients if already submitted locally
if (typeof window !== 'undefined') {
  for (const client of clientsList.value) {
    const savedScreening = healthScreeningsMap.value[client.id]
    if (savedScreening) {
      client.health_status = savedScreening.clearance_status
    }
    const savedAssessment = assessmentsMap.value[client.id]
    if (savedAssessment?.health_and_goals?.preferred_duration) {
      client.coaching_duration = savedAssessment.health_and_goals.preferred_duration
    }
  }
}

// Stage 3: Weekly Check-ins (persisted to localStorage)
const initialWeeklyCheckins: WeeklyCheckin[] = [
  {
    id: 'chk-seed-1',
    client_id: 'client-2',
    client_name: 'Sarah Miller',
    client_code: 'EF-002',
    week_number: 9,
    current_weight_kg: 64.2,
    workouts_completed: '4 workouts',
    nutrition_days_followed: '6 days',
    avg_daily_steps: 9400,
    avg_sleep_hours: '7–8 hours',
    daily_water_intake: '2.0 – 3.0 L',
    energy_level: 8,
    hunger_level: 5,
    workout_performance: 8,
    nutrition_consistency: 9,
    experienced_pain: 'No',
    biggest_challenge: 'Late dinner with colleagues on Friday night.',
    what_went_well: 'Hit all 4 Upper/Lower sessions and protein floor every day.',
    improve_next_week: 'Prep Sunday lunch boxes earlier.',
    help_needed: 'Can we add one more glute accessory next week?',
    coach_reviewed: false,
    coach_issues_identified: [],
    submitted_at: new Date(Date.now() - 8 * 3600 * 1000).toISOString()
  }
]

const weeklyCheckinsList = ref<WeeklyCheckin[]>(
  loadFromStorage<WeeklyCheckin[]>(STORAGE_CHECKINS_KEY, initialWeeklyCheckins)
)

const persistCheckins = () => {
  if (typeof window !== 'undefined') {
    localStorage.setItem(STORAGE_CHECKINS_KEY, JSON.stringify(weeklyCheckinsList.value))
  }
}

// Stage 4: Monthly Progress Assessments & Reports (persisted to localStorage)
const initialMonthlyAssessments: MonthlyAssessment[] = [
  {
    id: 'mth-seed-1',
    client_id: 'client-1',
    client_name: 'Alex Johnson',
    client_code: 'EF-001',
    checkpoint_label: 'Week 4 Review',
    weight_kg: 84.1,
    body_fat_pct: 16.5,
    skeletal_muscle_kg: 38.4,
    waist_cm: 85,
    hip_cm: 98,
    chest_cm: 102,
    thigh_cm: 57,
    arm_cm: 35.5,
    feel_stronger: 'Yes',
    stamina_improved: 'Yes',
    nutrition_more_consistent: 'Yes',
    sleep_improved: 'Somewhat',
    more_energetic: 'Yes',
    program_manageable: 'Yes',
    biggest_achievement: 'Down 2.3 kg and 3 cm off my waist while increasing incline press weight.',
    improve_next_month: 'Get to bed before 11pm on weekdays to improve sleep recovery.',
    coach_reviewed: true,
    starting_weight_kg: 86.4,
    starting_waist_cm: 88,
    workouts_completed_summary: '11 / 12',
    nutrition_adherence_summary: 'Improving (88%)',
    avg_daily_steps_summary: 8450,
    strength_progress_summary: 'Improving (+4kg on Incline DB Press)',
    sleep_feedback: 'Needs more attention (avg 6.2h)',
    coach_monthly_feedback: 'Strong first 4 weeks! Training consistency is great and waist dropped 3 cm. Let us tighten weekday bedtime before considering any calorie drop.',
    next_month_focus: 'Maintain consistency, hit 7+ hours sleep, and review calorie targets at Week 6.',
    reviewed_at: new Date(Date.now() - 48 * 3600 * 1000).toISOString(),
    submitted_at: new Date(Date.now() - 72 * 3600 * 1000).toISOString()
  }
]

const monthlyAssessmentsList = ref<MonthlyAssessment[]>(
  loadFromStorage<MonthlyAssessment[]>(STORAGE_MONTHLY_KEY, initialMonthlyAssessments)
)

const persistMonthly = () => {
  if (typeof window !== 'undefined') {
    localStorage.setItem(STORAGE_MONTHLY_KEY, JSON.stringify(monthlyAssessmentsList.value))
  }
}

// Stage 5: Program Completion Reviews & Renewals (persisted to localStorage)
const initialProgramReviews: ProgramReview[] = [
  {
    id: 'rev-seed-1',
    client_id: 'client-3',
    client_name: 'David Ramirez',
    client_code: 'EF-003',
    completed_package: '3 Months',
    satisfaction_score: 9,
    met_expectations: 'Exceeded Expectations',
    improvements_noticed: ['Fat Loss', 'Stronger Lifts', 'More Consistent Eating', 'Higher Daily Energy'],
    liked_most: 'Weekly Sunday check-ins and honest feedback without crash dieting.',
    could_improve: 'More quick high-protein hawker meal ideas.',
    next_fitness_goal: 'Body Recomposition & Strength',
    continue_interest: 'Yes — 6 Months',
    would_recommend: 'Definitely Yes',
    allow_public_testimonial: true,
    renewal_processed: false,
    submitted_at: new Date(Date.now() - 24 * 3600 * 1000).toISOString()
  }
]

const programReviewsList = ref<ProgramReview[]>(
  loadFromStorage<ProgramReview[]>(STORAGE_REVIEWS_KEY, initialProgramReviews)
)

const persistReviews = () => {
  if (typeof window !== 'undefined') {
    localStorage.setItem(STORAGE_REVIEWS_KEY, JSON.stringify(programReviewsList.value))
  }
}

// Hevy-style completed workout sessions
const initialWorkoutSessions: WorkoutSessionLog[] = [
  {
    id: 'ws-seed-1',
    client_id: 'client-1',
    client_name: 'Alex Johnson',
    client_code: 'EF-001',
    title: 'Push Day A',
    duration_seconds: 2880,
    total_volume_kg: 4180,
    total_sets: 7,
    rpe: 8,
    client_notes: 'Incline DB press felt super smooth today. Zero right shoulder pinch!',
    exercises: [
      {
        exercise_id: 'ex-1',
        title: 'Incline Dumbbell Press',
        category: 'Chest',
        rest_seconds: 90,
        sets: [
          { setNum: 1, weight: 30, reps: 10, completed: true },
          { setNum: 2, weight: 32, reps: 10, completed: true },
          { setNum: 3, weight: 34, reps: 8, completed: true },
          { setNum: 4, weight: 34, reps: 8, completed: true }
        ]
      },
      {
        exercise_id: 'ex-4',
        title: 'Dumbbell Lateral Raise',
        category: 'Shoulders',
        rest_seconds: 60,
        sets: [
          { setNum: 1, weight: 12, reps: 15, completed: true },
          { setNum: 2, weight: 12, reps: 14, completed: true },
          { setNum: 3, weight: 12, reps: 12, completed: true }
        ]
      }
    ],
    coach_reviewed: true,
    coach_comment: 'Great volume jump on Incline Press! Next week aim for 34kg x 9 reps on sets 3 & 4.',
    reviewed_at: new Date(Date.now() - 18 * 3600 * 1000).toISOString(),
    completed_at: new Date(Date.now() - 26 * 3600 * 1000).toISOString()
  }
]

const workoutSessionsList = ref<WorkoutSessionLog[]>(
  loadFromStorage<WorkoutSessionLog[]>(STORAGE_WORKOUT_SESSIONS_KEY, initialWorkoutSessions)
)

const persistWorkoutSessions = () => {
  if (typeof window !== 'undefined' && isDemoAccount.value) {
    localStorage.setItem(STORAGE_WORKOUT_SESSIONS_KEY, JSON.stringify(workoutSessionsList.value))
  }
}

// Bookings
const bookingsList = ref<Booking[]>([
  {
    id: 'book-101',
    client_id: 'client-1',
    client_name: 'Alex Johnson',
    client_phone: '+1 (555) 234-5678',
    trainer_id: 'coach-1',
    session_type: '1-on-1 PT (45m)',
    start_time: new Date(Date.now() + 26 * 3600 * 1000).toISOString(), // Tomorrow afternoon
    end_time: new Date(Date.now() + (26 * 3600 + 45 * 60) * 1000).toISOString(),
    status: 'confirmed',
    notes: 'Focus on bench press bar path & shoulder stability cues',
    fitness_level: 'Intermediate',
    target_goal: 'Strength & Hypertrophy',
    created_at: new Date(Date.now() - 24 * 3600 * 1000).toISOString()
  },
  {
    id: 'book-102',
    client_id: 'client-2',
    client_name: 'Sarah Miller',
    client_phone: '+1 (555) 345-6789',
    trainer_id: 'coach-1',
    session_type: '1st Assessment (60m)',
    start_time: new Date(Date.now() + 52 * 3600 * 1000).toISOString(),
    end_time: new Date(Date.now() + 53 * 3600 * 1000).toISOString(),
    status: 'confirmed',
    notes: 'New client mobility screen and squat test',
    fitness_level: 'Beginner',
    target_goal: 'Fat Loss & Core Strength',
    created_at: new Date(Date.now() - 48 * 3600 * 1000).toISOString()
  }
])

// Meal logs
const mealLogsList = ref<MealLog[]>([
  {
    id: 'meal-1',
    client_id: 'client-1',
    client_name: 'Alex Johnson',
    client_avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400&auto=format&fit=crop&q=80',
    image_url: 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=600&auto=format&fit=crop&q=80',
    meal_type: 'Breakfast',
    items: [
      { name: 'Oatmeal with Almond Milk', grams: 220, calories: 230, protein: 9, carbs: 42, fat: 4.5 },
      { name: 'Whey Protein Isolate Scoop', grams: 32, calories: 120, protein: 25, carbs: 2, fat: 1 },
      { name: 'Fresh Blueberries', grams: 75, calories: 45, protein: 0.5, carbs: 11, fat: 0.3 },
      { name: 'Crushed Walnuts', grams: 20, calories: 130, protein: 3, carbs: 3, fat: 12.5 }
    ],
    total_calories: 525,
    total_protein: 37.5,
    total_carbs: 58,
    total_fat: 18.3,
    coach_comment: 'Solid complex carbs and anti-inflammatory fats. Keep this standard!',
    is_approved: true,
    logged_at: new Date(Date.now() - 4 * 3600 * 1000).toISOString()
  },
  {
    id: 'meal-2',
    client_id: 'client-1',
    client_name: 'Alex Johnson',
    client_avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400&auto=format&fit=crop&q=80',
    image_url: 'https://images.unsplash.com/photo-1532550907401-a500c9a57435?w=600&auto=format&fit=crop&q=80',
    meal_type: 'Lunch',
    items: [
      { name: 'Grilled Herb Chicken Breast', grams: 180, calories: 290, protein: 55, carbs: 0, fat: 6 },
      { name: 'Steamed Jasmine Rice', grams: 200, calories: 260, protein: 5, carbs: 58, fat: 0.5 },
      { name: 'Charred Broccoli & Garlic', grams: 120, calories: 55, protein: 4, carbs: 8, fat: 1.5 },
      { name: 'Extra Virgin Olive Oil', grams: 8, calories: 72, protein: 0, carbs: 0, fat: 8 }
    ],
    total_calories: 677,
    total_protein: 64,
    total_carbs: 66,
    total_fat: 16,
    coach_comment: 'Prime pre-workout fuel. Great balance of clean starches and lean protein.',
    is_approved: true,
    logged_at: new Date(Date.now() - 1 * 3600 * 1000).toISOString()
  },
  {
    id: 'meal-3',
    client_id: 'client-2',
    client_name: 'Sarah Miller',
    client_avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=400&auto=format&fit=crop&q=80',
    image_url: 'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=600&auto=format&fit=crop&q=80',
    meal_type: 'Lunch',
    items: [
      { name: 'Wild Caught Salmon Fillet', grams: 160, calories: 340, protein: 34, carbs: 0, fat: 20 },
      { name: 'Quinoa Bowl with Avocado', grams: 180, calories: 280, protein: 8, carbs: 36, fat: 12 },
      { name: 'Mixed Baby Greens', grams: 80, calories: 25, protein: 2, carbs: 4, fat: 0 }
    ],
    total_calories: 645,
    total_protein: 44,
    total_carbs: 40,
    total_fat: 32,
    coach_comment: 'High in Omega-3s which will accelerate your knee recovery. Approved!',
    is_approved: true,
    logged_at: new Date(Date.now() - 2 * 3600 * 1000).toISOString()
  }
])

// Hydration state
const dailyWaterMl = ref(2250)

// Metrics history
const metricsHistory = ref<MetricEntry[]>([
  { id: 'm-1', date: '2026-08-10', weight_kg: 86.4, body_fat_percentage: 18.2, notes: 'Initial baseline weigh-in' },
  { id: 'm-2', date: '2026-08-17', weight_kg: 85.8, body_fat_percentage: 17.8, notes: 'Feeling stronger, sleep improved' },
  { id: 'm-3', date: '2026-08-24', weight_kg: 85.1, body_fat_percentage: 17.4, notes: 'Down 1.3kg total, squat felt effortless' },
  { id: 'm-4', date: '2026-08-31', weight_kg: 84.6, body_fat_percentage: 16.9, notes: 'Cardio endurance up, waist measurement -2cm' },
  { id: 'm-5', date: '2026-09-07', weight_kg: 84.1, body_fat_percentage: 16.5, notes: 'Current week check-in' }
])

// Workout set logs
const workoutLogs = ref<Record<string, { setNum: number; weight: number; reps: number; completed: boolean }[]>>({
  'ex-1': [
    { setNum: 1, weight: 32, reps: 10, completed: true },
    { setNum: 2, weight: 34, reps: 9, completed: true },
    { setNum: 3, weight: 36, reps: 8, completed: false },
    { setNum: 4, weight: 36, reps: 8, completed: false }
  ],
  'ex-2': [
    { setNum: 1, weight: 90, reps: 10, completed: true },
    { setNum: 2, weight: 100, reps: 10, completed: false },
    { setNum: 3, weight: 105, reps: 8, completed: false }
  ]
})

export const useEndureStore = () => {
  // Current client computation
  const activeClient = computed(() => {
    return clientsList.value.find(c => c.id === activeClientId.value) || clientsList.value[0]
  })

  // Current user depending on role
  const currentUser = computed<Profile>(() => {
    return currentRole.value === 'coach' ? initialCoach : activeClient.value
  })

  // Active client's meals filtered by local calendar date (resets daily at midnight!)
  const getMealsForDate = (dateKey: string) => {
    return mealLogsList.value.filter(
      m => m.client_id === activeClientId.value && getLocalDateKey(m.logged_at) === dateKey
    )
  }

  const getNutritionTotalsForDate = (dateKey: string) => {
    return getMealsForDate(dateKey).reduce(
      (acc, m) => {
        acc.calories += m.total_calories
        acc.protein += m.total_protein
        acc.carbs += m.total_carbs
        acc.fat += m.total_fat
        return acc
      },
      { calories: 0, protein: 0, carbs: 0, fat: 0 }
    )
  }

  const loggedMealDateKeys = computed(() => {
    const set = new Set<string>()
    for (const m of mealLogsList.value) {
      if (m.client_id === activeClientId.value) {
        set.add(getLocalDateKey(m.logged_at))
      }
    }
    return set
  })

  // Today's total nutrition for active client (resets daily!)
  const todayMeals = computed(() => {
    return getMealsForDate(getLocalDateKey(new Date()))
  })

  const nutritionTotals = computed(() => {
    return getNutritionTotalsForDate(getLocalDateKey(new Date()))
  })

  // Next upcoming session for active client
  const nextSession = computed(() => {
    const upcoming = bookingsList.value
      .filter(b => b.client_id === activeClientId.value && b.status === 'confirmed' && new Date(b.start_time) > new Date())
      .sort((a, b) => new Date(a.start_time).getTime() - new Date(b.start_time).getTime())
    return upcoming[0] || null
  })

  // Next upcoming sessions for coach
  const coachUpcomingSessions = computed(() => {
    return bookingsList.value
      .filter(b => b.status === 'confirmed')
      .sort((a, b) => new Date(a.start_time).getTime() - new Date(b.start_time).getTime())
  })

  // Role switching
  const switchRole = (role: 'client' | 'coach') => {
    currentRole.value = role
  }

  const setActiveClient = (id: string) => {
    activeClientId.value = id
  }

  // Hydrate store cleanly based on authenticated Supabase user:
  // ONLY client.test@email.com & coach.test@email.com load mock/seed content.
  // All real accounts start completely clean with empty stats and build up per user.
  const syncAuthenticatedUser = (
    user: { id: string; email?: string | null },
    profile?: Partial<Profile> | null,
    realCoachClients?: Profile[]
  ) => {
    const email = (user.email || '').trim().toLowerCase()
    activeUserEmail.value = email
    const demo = isMockDemoAccount(email)
    isDemoAccount.value = demo

    const role: 'coach' | 'client' = profile?.role === 'coach' ? 'coach' : 'client'
    currentRole.value = role

    if (demo) {
      // Keep full mock showcase dataset for test accounts
      if (!clientsList.value.length) {
        clientsList.value = JSON.parse(JSON.stringify(initialClients))
      }
      if (!exercisesList.value.length) {
        exercisesList.value = JSON.parse(JSON.stringify(initialExercises))
      }
      activeClientId.value = 'client-1'
      return
    }

    // REAL ACCOUNT: Load user-scoped storage (empty by default, zero mock data!)
    const scopePrefix = `endure_live_${user.id}`
    const loadScoped = <T>(suffix: string, fallback: T): T =>
      loadFromStorage<T>(`${scopePrefix}_${suffix}`, fallback)

    if (role === 'coach') {
      clientsList.value = realCoachClients && realCoachClients.length > 0
        ? realCoachClients
        : loadScoped<Profile[]>('clients', [])
      activeClientId.value = clientsList.value[0]?.id || ''
      mealLogsList.value = loadScoped<MealLog[]>('meals', [])
      bookingsList.value = loadScoped<Booking[]>('bookings', [])
      metricsHistory.value = loadScoped<MetricEntry[]>('metrics', [])
      weeklyCheckinsList.value = loadScoped<WeeklyCheckin[]>('checkins', [])
      monthlyAssessmentsList.value = loadScoped<MonthlyAssessment[]>('monthly', [])
      programReviewsList.value = loadScoped<ProgramReview[]>('reviews', [])
      exercisesList.value = loadScoped<Exercise[]>('exercises', [])
      workoutLogs.value = loadScoped('workout_logs', {})
      workoutSessionsList.value = loadScoped<WorkoutSessionLog[]>('workout_sessions', [])
      dailyWaterMl.value = loadScoped<number>('water_ml', 0)
      return
    }

    // REAL CLIENT ACCOUNT: Start with clean empty stats and their own profile
    const realProfile: Profile = {
      id: user.id,
      client_code: profile?.client_code || undefined,
      full_name: profile?.full_name || user.email?.split('@')[0] || 'Endure Member',
      role: 'client',
      phone_number: profile?.phone_number || '',
      coaching_duration: profile?.coaching_duration || '3 Months',
      program_start_date: profile?.program_start_date || new Date().toISOString().split('T')[0],
      program_end_date: profile?.program_end_date,
      health_status: profile?.health_status || 'not_submitted',
      client_status: profile?.client_status || 'Active',
      payment_status: profile?.payment_status || 'Paid',
      weekly_checkin_status: profile?.weekly_checkin_status || 'Pending',
      monthly_review_status: profile?.monthly_review_status || 'Pending',
      target_calories: profile?.target_calories || 2000,
      target_protein: profile?.target_protein || 140,
      target_carbs: profile?.target_carbs || 200,
      target_fat: profile?.target_fat || 60,
      target_daily_steps: profile?.target_daily_steps || 8000,
      weekly_training_schedule: profile?.weekly_training_schedule || 'Pending Coach Setup',
      injuries_notes: profile?.injuries_notes || '',
      avatar_url: profile?.avatar_url || ''
    }

    clientsList.value = [realProfile]
    activeClientId.value = user.id
    mealLogsList.value = loadScoped<MealLog[]>('meals', [])
    bookingsList.value = loadScoped<Booking[]>('bookings', [])
    metricsHistory.value = loadScoped<MetricEntry[]>('metrics', [])
    weeklyCheckinsList.value = loadScoped<WeeklyCheckin[]>('checkins', [])
    monthlyAssessmentsList.value = loadScoped<MonthlyAssessment[]>('monthly', [])
    programReviewsList.value = loadScoped<ProgramReview[]>('reviews', [])
    exercisesList.value = loadScoped<Exercise[]>('exercises', [])
    workoutLogs.value = loadScoped('workout_logs', {})
    workoutSessionsList.value = loadScoped<WorkoutSessionLog[]>('workout_sessions', [])
    dailyWaterMl.value = loadScoped<number>(`water_ml_${getLocalDateKey(new Date())}`, 0)
  }

  const persistLiveScoped = (suffix: string, data: any) => {
    if (typeof window === 'undefined' || isDemoAccount.value || !activeClientId.value) return
    const key = `endure_live_${activeClientId.value}_${suffix}`
    localStorage.setItem(key, JSON.stringify(data))
  }

  // Hydration actions (resets daily per YYYY-MM-DD!)
  const addWater = (amountMl: number = 250) => {
    dailyWaterMl.value = Math.min(6000, dailyWaterMl.value + amountMl)
    persistLiveScoped(`water_ml_${getLocalDateKey(new Date())}`, dailyWaterMl.value)
  }

  // Meal actions (supports both meal_type and legacy mealType + optional custom date)
  const addMeal = (meal: Omit<MealLog, 'id' | 'logged_at'> & { mealType?: MealLog['meal_type']; logged_at?: string }) => {
    const resolvedMealType: MealLog['meal_type'] = meal.meal_type || meal.mealType || 'Lunch'
    const newMeal: MealLog = {
      id: `meal-${Date.now()}`,
      client_id: activeClientId.value,
      client_name: activeClient.value?.full_name || 'Member',
      client_avatar: activeClient.value?.avatar_url,
      image_url: meal.image_url,
      meal_type: resolvedMealType,
      items: meal.items || [],
      total_calories: Math.round(meal.total_calories || 0),
      total_protein: Math.round(meal.total_protein || 0),
      total_carbs: Math.round(meal.total_carbs || 0),
      total_fat: Math.round(meal.total_fat || 0),
      coach_comment: meal.coach_comment,
      is_approved: meal.is_approved,
      logged_at: meal.logged_at || new Date().toISOString()
    }
    mealLogsList.value.unshift(newMeal)
    persistLiveScoped('meals', mealLogsList.value)
    return newMeal
  }

  const setMealLogs = (meals: MealLog[]) => {
    mealLogsList.value = meals
  }

  const approveMeal = (mealId: string, comment?: string) => {
    const meal = mealLogsList.value.find(m => m.id === mealId)
    if (meal) {
      meal.is_approved = true
      if (comment) meal.coach_comment = comment
    }
  }

  const addCoachMealComment = (mealId: string, comment: string) => {
    const meal = mealLogsList.value.find(m => m.id === mealId)
    if (meal) {
      meal.coach_comment = comment
      meal.is_approved = true
    }
  }

  // Bookings actions
  const createBooking = (data: {
    session_type: string
    start_time: string
    end_time: string
    client_name: string
    client_phone?: string
    notes?: string
    fitness_level?: string
    target_goal?: string
    injuries_notes?: string
  }) => {
    const newBooking: Booking = {
      id: `book-${Date.now().toString().slice(-4)}`,
      client_id: activeClientId.value,
      client_name: data.client_name,
      client_phone: data.client_phone,
      trainer_id: 'coach-1',
      session_type: data.session_type,
      start_time: data.start_time,
      end_time: data.end_time,
      status: 'confirmed',
      notes: data.notes,
      fitness_level: data.fitness_level,
      target_goal: data.target_goal,
      injuries_notes: data.injuries_notes,
      created_at: new Date().toISOString()
    }
    bookingsList.value.push(newBooking)
    return newBooking
  }

  // Business Rule: Check 12-hour policy
  const canCancelOrReschedule = (startTimeStr: string): { allowed: boolean; hoursRemaining: number; reason?: string } => {
    const sessionTime = new Date(startTimeStr).getTime()
    const now = Date.now()
    const hoursRemaining = (sessionTime - now) / (1000 * 3600)
    if (hoursRemaining < 12) {
      return {
        allowed: false,
        hoursRemaining,
        reason: 'Sessions cannot be cancelled or rescheduled within 12 hours of the start time per Endure policy.'
      }
    }
    return { allowed: true, hoursRemaining }
  }

  const cancelBooking = (bookingId: string) => {
    const booking = bookingsList.value.find(b => b.id === bookingId)
    if (!booking) throw new Error('Booking not found')
    const check = canCancelOrReschedule(booking.start_time)
    if (!check.allowed) {
      throw new Error(check.reason)
    }
    booking.status = 'cancelled'
    return booking
  }

  // Workout set completion toggle
  const toggleSetComplete = (exerciseId: string, setIndex: number, weight?: number, reps?: number) => {
    if (!workoutLogs.value[exerciseId]) {
      workoutLogs.value[exerciseId] = []
    }
    const sets = workoutLogs.value[exerciseId]
    if (sets[setIndex]) {
      sets[setIndex].completed = !sets[setIndex].completed
      if (weight !== undefined) sets[setIndex].weight = weight
      if (reps !== undefined) sets[setIndex].reps = reps
    } else {
      sets[setIndex] = {
        setNum: setIndex + 1,
        weight: weight || 0,
        reps: reps || 0,
        completed: true
      }
    }
  }

  // Update client targets & program settings from Master Dashboard
  const updateClientTargets = (clientId: string, targets: Partial<Profile>) => {
    const client = clientsList.value.find(c => c.id === clientId)
    if (client) {
      Object.assign(client, targets)
      if (targets.coaching_duration) {
        client.membership_tier = `Online PT · ${targets.coaching_duration}`
      }
      persistClients()
    }
  }

  // Stage 2: Calculate end date from start date + coaching duration
  const calculateProgramEndDate = (startDateStr: string, duration: CoachingDuration): string => {
    const start = new Date(startDateStr)
    if (isNaN(start.getTime())) return ''
    const totalWeeks = PROGRAM_TEMPLATES[duration].totalWeeks
    const end = new Date(start.getTime() + totalWeeks * 7 * 24 * 3600 * 1000)
    return end.toISOString().split('T')[0]
  }

  // Stage 2: Add new client with unique Client ID (EF-00X)
  const addNewClient = (payload: {
    full_name: string
    phone_number: string
    coaching_duration: CoachingDuration
    program_start_date: string
    payment_status: PaymentStatus
    target_calories: number
    target_protein: number
    target_carbs: number
    target_fat: number
    target_daily_steps: number
    weekly_training_schedule: string
    injuries_notes?: string
  }) => {
    const nextNum = clientsList.value.length + 1
    const clientCode = `EF-${String(nextNum).padStart(3, '0')}`
    const newClient: Profile = {
      id: `client-${Date.now()}`,
      client_code: clientCode,
      full_name: payload.full_name.trim(),
      role: 'client',
      coach_id: 'coach-1',
      phone_number: payload.phone_number.trim(),
      coaching_duration: payload.coaching_duration,
      program_start_date: payload.program_start_date,
      program_end_date: calculateProgramEndDate(payload.program_start_date, payload.coaching_duration),
      health_status: 'not_submitted',
      client_status: 'Active',
      payment_status: payload.payment_status,
      weekly_checkin_status: 'Pending',
      monthly_review_status: 'Pending',
      target_calories: payload.target_calories,
      target_protein: payload.target_protein,
      target_carbs: payload.target_carbs,
      target_fat: payload.target_fat,
      target_daily_steps: payload.target_daily_steps,
      weekly_training_schedule: payload.weekly_training_schedule,
      membership_tier: `Online PT · ${payload.coaching_duration}`,
      adherence_rate: 100,
      injuries_notes: payload.injuries_notes || '',
      created_at: new Date().toISOString()
    }
    clientsList.value.unshift(newClient)
    persistClients()
    return newClient
  }

  // Stage 2: Compute current week, active phase & progress % for any client
  const getClientProgramProgress = (client?: Profile | null) => {
    const duration: CoachingDuration = client?.coaching_duration || '3 Months'
    const template = PROGRAM_TEMPLATES[duration]
    const startStr = client?.program_start_date
    let currentWeek = 1

    if (startStr) {
      const startMs = new Date(startStr).getTime()
      const diffWeeks = Math.floor((Date.now() - startMs) / (7 * 24 * 3600 * 1000)) + 1
      currentWeek = Math.min(template.totalWeeks, Math.max(1, diffWeeks))
    }

    const activePhase =
      template.phases.find(p => currentWeek >= p.startWeek && currentWeek <= p.endWeek) ||
      template.phases[0]

    const percentComplete = Math.round((currentWeek / template.totalWeeks) * 100)

    return {
      duration,
      template,
      currentWeek,
      totalWeeks: template.totalWeeks,
      activePhase,
      percentComplete
    }
  }

  // Add new exercise to CMS
  const addExercise = (exercise: Omit<Exercise, 'id'>) => {
    const newEx: Exercise = {
      ...exercise,
      id: `ex-${Date.now()}`
    }
    exercisesList.value.unshift(newEx)
    return newEx
  }

  // Add metric
  const addMetricEntry = (weight: number, bodyFat?: number, notes?: string) => {
    const entry: MetricEntry = {
      id: `m-${Date.now()}`,
      date: new Date().toISOString().split('T')[0],
      weight_kg: weight,
      body_fat_percentage: bodyFat,
      notes
    }
    metricsHistory.value.push(entry)
    persistLiveScoped('metrics', metricsHistory.value)
    return entry
  }

  // Stage 1: Submit Initial Assessment (Form 01) + Health Screening & Consent (Form 02)
  const submitStage1Onboarding = (
    assessment: Omit<ClientAssessment, 'client_id' | 'submitted_at'>,
    screening: Omit<HealthScreening, 'client_id' | 'submitted_at' | 'clearance_status'>
  ) => {
    const cid = activeClientId.value
    const now = new Date().toISOString()

    const requiresCoachReview = assessment.has_health_flags || screening.parq_flagged
    const computedStatus: HealthClearanceStatus = requiresCoachReview ? 'review_required' : 'pending'

    const savedAssessment: ClientAssessment = {
      ...assessment,
      client_id: cid,
      submitted_at: now
    }

    const savedScreening: HealthScreening = {
      ...screening,
      client_id: cid,
      submitted_at: now,
      clearance_status: computedStatus
    }

    assessmentsMap.value[cid] = savedAssessment
    healthScreeningsMap.value[cid] = savedScreening

    const client = clientsList.value.find(c => c.id === cid)
    if (client) {
      client.health_status = computedStatus
      client.coaching_duration = assessment.health_and_goals.preferred_duration
      if (assessment.personal.full_name.trim()) {
        client.full_name = assessment.personal.full_name.trim()
      }
      if (assessment.personal.phone.trim()) {
        client.phone_number = assessment.personal.phone.trim()
      }
      if (screening.health_details.trim() || assessment.health_and_goals.health_notes.trim()) {
        client.injuries_notes = [assessment.health_and_goals.health_notes, screening.health_details]
          .filter(Boolean)
          .join(' | ')
      }
    }

    if (typeof window !== 'undefined') {
      localStorage.setItem(STORAGE_ASSESSMENTS_KEY, JSON.stringify(assessmentsMap.value))
      localStorage.setItem(STORAGE_SCREENINGS_KEY, JSON.stringify(healthScreeningsMap.value))
      persistClients()
    }

    return { assessment: savedAssessment, screening: savedScreening, status: computedStatus }
  }

  const updateClientHealthStatus = (
    clientId: string,
    status: HealthClearanceStatus,
    coachReviewNotes?: string
  ) => {
    const client = clientsList.value.find(c => c.id === clientId)
    if (client) {
      client.health_status = status
      persistClients()
    }
    const screening = healthScreeningsMap.value[clientId]
    if (screening) {
      screening.clearance_status = status
      if (coachReviewNotes !== undefined) {
        screening.coach_review_notes = coachReviewNotes
      }
      screening.reviewed_at = new Date().toISOString()
      if (typeof window !== 'undefined') {
        localStorage.setItem(STORAGE_SCREENINGS_KEY, JSON.stringify(healthScreeningsMap.value))
      }
    }
  }

  const activeClientAssessment = computed(() => assessmentsMap.value[activeClientId.value] || null)
  const activeClientScreening = computed(() => healthScreeningsMap.value[activeClientId.value] || null)

  // Stage 3: Weekly Check-in actions
  const activeClientCheckins = computed(() => {
    return weeklyCheckinsList.value
      .filter(c => c.client_id === activeClientId.value)
      .sort((a, b) => new Date(b.submitted_at).getTime() - new Date(a.submitted_at).getTime())
  })

  const pendingCheckinReviewsCount = computed(() => {
    return weeklyCheckinsList.value.filter(c => !c.coach_reviewed).length
  })

  // Stage 4: Monthly Assessment & Report computed/actions
  const activeClientMonthlyAssessments = computed(() => {
    return monthlyAssessmentsList.value
      .filter(m => m.client_id === activeClientId.value)
      .sort((a, b) => new Date(b.submitted_at).getTime() - new Date(a.submitted_at).getTime())
  })

  const pendingMonthlyReviewsCount = computed(() => {
    return monthlyAssessmentsList.value.filter(m => !m.coach_reviewed).length
  })

  const submitMonthlyAssessment = (
    payload: Omit<
      MonthlyAssessment,
      'id' | 'client_id' | 'client_name' | 'client_code' | 'coach_reviewed' | 'submitted_at'
    >
  ) => {
    const client = activeClient.value
    const firstMetric = metricsHistory.value[0]
    const assessment = assessmentsMap.value[client.id]

    const newItem: MonthlyAssessment = {
      ...payload,
      id: `mth-${Date.now()}`,
      client_id: client.id,
      client_name: client.full_name,
      client_code: client.client_code,
      starting_weight_kg: payload.starting_weight_kg || assessment?.personal.weight_kg || firstMetric?.weight_kg || payload.weight_kg,
      starting_waist_cm: payload.starting_waist_cm || assessment?.personal.waist_cm || undefined,
      coach_reviewed: false,
      submitted_at: new Date().toISOString()
    }
    monthlyAssessmentsList.value.unshift(newItem)
    if (isDemoAccount.value) persistMonthly()
    else persistLiveScoped('monthly', monthlyAssessmentsList.value)

    if (payload.weight_kg > 0) {
      addMetricEntry(
        payload.weight_kg,
        payload.body_fat_pct || undefined,
        `${payload.checkpoint_label} Monthly Assessment`
      )
    }
    return newItem
  }

  const publishMonthlyReview = (
    assessmentId: string,
    review: {
      starting_weight_kg?: number
      starting_waist_cm?: number
      workouts_completed_summary: string
      nutrition_adherence_summary: string
      avg_daily_steps_summary: number
      strength_progress_summary: string
      sleep_feedback: string
      coach_monthly_feedback: string
      next_month_focus: string
    }
  ) => {
    const item = monthlyAssessmentsList.value.find(m => m.id === assessmentId)
    if (!item) return null
    item.coach_reviewed = true
    if (review.starting_weight_kg !== undefined) item.starting_weight_kg = review.starting_weight_kg
    if (review.starting_waist_cm !== undefined) item.starting_waist_cm = review.starting_waist_cm
    item.workouts_completed_summary = review.workouts_completed_summary
    item.nutrition_adherence_summary = review.nutrition_adherence_summary
    item.avg_daily_steps_summary = review.avg_daily_steps_summary
    item.strength_progress_summary = review.strength_progress_summary
    item.sleep_feedback = review.sleep_feedback
    item.coach_monthly_feedback = review.coach_monthly_feedback
    item.next_month_focus = review.next_month_focus
    item.reviewed_at = new Date().toISOString()
    persistMonthly()

    updateClientTargets(item.client_id, { monthly_review_status: 'Completed' })
    return item
  }

  // Stage 5: Program Completion Reviews & 1-Click Renewal
  const activeClientReviews = computed(() => {
    return programReviewsList.value
      .filter(r => r.client_id === activeClientId.value)
      .sort((a, b) => new Date(b.submitted_at).getTime() - new Date(a.submitted_at).getTime())
  })

  const pendingRenewalsCount = computed(() => {
    return programReviewsList.value.filter(
      r => !r.renewal_processed && r.continue_interest.startsWith('Yes')
    ).length
  })

  const submitProgramReview = (
    payload: Omit<ProgramReview, 'id' | 'client_id' | 'client_name' | 'client_code' | 'renewal_processed' | 'submitted_at'>
  ) => {
    const client = activeClient.value
    const review: ProgramReview = {
      ...payload,
      id: `rev-${Date.now()}`,
      client_id: client.id,
      client_name: client.full_name,
      client_code: client.client_code,
      renewal_processed: false,
      submitted_at: new Date().toISOString()
    }
    programReviewsList.value.unshift(review)
    if (isDemoAccount.value) persistReviews()
    else persistLiveScoped('reviews', programReviewsList.value)
    return review
  }

  const processClientRenewal = (reviewId: string, nextDuration: CoachingDuration) => {
    const review = programReviewsList.value.find(r => r.id === reviewId)
    if (!review) return null
    const today = new Date().toISOString().split('T')[0]
    const nextEnd = calculateProgramEndDate(today, nextDuration)

    updateClientTargets(review.client_id, {
      coaching_duration: nextDuration,
      program_start_date: today,
      program_end_date: nextEnd,
      client_status: 'Active',
      payment_status: 'Paid',
      weekly_checkin_status: 'Pending',
      monthly_review_status: 'Pending'
    })

    review.renewal_processed = true
    persistReviews()
    return review
  }

  // Hevy-style Workout Sessions (Client logbook + Coach review)
  const activeClientWorkoutSessions = computed(() => {
    return workoutSessionsList.value
      .filter(s => s.client_id === activeClientId.value)
      .sort((a, b) => new Date(b.completed_at).getTime() - new Date(a.completed_at).getTime())
  })

  const pendingWorkoutReviewsCount = computed(() => {
    return workoutSessionsList.value.filter(s => !s.coach_reviewed).length
  })

  const getPreviousExerciseSets = (exerciseTitle: string): LoggedExerciseSet[] => {
    const key = exerciseTitle.trim().toLowerCase()
    for (const session of activeClientWorkoutSessions.value) {
      const found = session.exercises.find(e => e.title.trim().toLowerCase() === key)
      if (found && found.sets.length) return found.sets
    }
    return []
  }

  const saveCompletedWorkout = (payload: {
    title: string
    duration_seconds: number
    rpe?: number
    client_notes?: string
    exercises: LoggedWorkoutExercise[]
  }) => {
    const client = activeClient.value
    const cleanedExercises = payload.exercises
      .map(ex => ({
        ...ex,
        sets: ex.sets.filter(s => s.completed)
      }))
      .filter(ex => ex.sets.length > 0)

    const totalSets = cleanedExercises.reduce((sum, ex) => sum + ex.sets.length, 0)
    const totalVolume = cleanedExercises.reduce(
      (sum, ex) => sum + ex.sets.reduce((sSum, s) => sSum + (Number(s.weight) || 0) * (Number(s.reps) || 0), 0),
      0
    )

    const session: WorkoutSessionLog = {
      id: `ws-${Date.now()}`,
      client_id: client?.id || activeClientId.value || 'client-1',
      client_name: client?.full_name || 'Endure Member',
      client_code: client?.client_code,
      title: payload.title.trim() || 'Workout Session',
      duration_seconds: payload.duration_seconds,
      total_volume_kg: Math.round(totalVolume * 10) / 10,
      total_sets: totalSets,
      rpe: payload.rpe,
      client_notes: payload.client_notes?.trim() || '',
      exercises: cleanedExercises,
      coach_reviewed: false,
      completed_at: new Date().toISOString()
    }

    workoutSessionsList.value.unshift(session)
    if (isDemoAccount.value) persistWorkoutSessions()
    else persistLiveScoped('workout_sessions', workoutSessionsList.value)

    return session
  }

  const reviewWorkoutSession = (sessionId: string, comment: string) => {
    const item = workoutSessionsList.value.find(s => s.id === sessionId)
    if (!item) return null
    item.coach_reviewed = true
    item.coach_comment = comment.trim()
    item.reviewed_at = new Date().toISOString()
    if (isDemoAccount.value) persistWorkoutSessions()
    else persistLiveScoped('workout_sessions', workoutSessionsList.value)
    return item
  }

  const setWorkoutSessions = (sessions: WorkoutSessionLog[]) => {
    workoutSessionsList.value = sessions
  }

  const submitWeeklyCheckin = (
    payload: Omit<
      WeeklyCheckin,
      'id' | 'client_id' | 'client_name' | 'client_code' | 'coach_reviewed' | 'coach_issues_identified' | 'submitted_at'
    >
  ) => {
    const client = activeClient.value
    const newCheckin: WeeklyCheckin = {
      ...payload,
      id: `chk-${Date.now()}`,
      client_id: client.id,
      client_name: client.full_name,
      client_code: client.client_code,
      coach_reviewed: false,
      coach_issues_identified: [],
      submitted_at: new Date().toISOString()
    }
    weeklyCheckinsList.value.unshift(newCheckin)
    if (isDemoAccount.value) persistCheckins()
    else persistLiveScoped('checkins', weeklyCheckinsList.value)

    // Sync Master Dashboard status + weight metrics history
    updateClientTargets(client.id, { weekly_checkin_status: 'Completed' })
    if (payload.current_weight_kg > 0) {
      addMetricEntry(
        payload.current_weight_kg,
        undefined,
        `Week ${payload.week_number} Check-in (${payload.workouts_completed}, ${payload.avg_daily_steps} steps)`
      )
    }
    return newCheckin
  }

  const reviewWeeklyCheckin = (
    checkinId: string,
    review: {
      issues: string[]
      feedback: string
      decision: 'Keep Plan As-Is' | 'Adjust Calories' | 'Adjust Steps / Cardio' | 'Modify Training'
      adjustmentNotes?: string
    }
  ) => {
    const item = weeklyCheckinsList.value.find(c => c.id === checkinId)
    if (!item) return null
    item.coach_reviewed = true
    item.coach_issues_identified = review.issues
    item.coach_feedback = review.feedback
    item.coach_adjustment_decision = review.decision
    item.coach_adjustment_notes = review.adjustmentNotes || ''
    item.reviewed_at = new Date().toISOString()
    persistCheckins()
    return item
  }

  return {
    // State
    currentRole,
    currentUser,
    isDemoAccount,
    activeUserEmail,
    activeClientId,
    activeClient,
    clientsList,
    bookingsList,
    mealLogsList,
    todayMeals,
    nutritionTotals,
    loggedMealDateKeys,
    dailyWaterMl,
    nextSession,
    coachUpcomingSessions,
    exercisesList,
    workoutLogs,
    metricsHistory,
    assessmentsMap,
    healthScreeningsMap,
    activeClientAssessment,
    activeClientScreening,
    weeklyCheckinsList,
    activeClientCheckins,
    pendingCheckinReviewsCount,
    monthlyAssessmentsList,
    activeClientMonthlyAssessments,
    pendingMonthlyReviewsCount,
    programReviewsList,
    activeClientReviews,
    pendingRenewalsCount,
    workoutSessionsList,
    activeClientWorkoutSessions,
    pendingWorkoutReviewsCount,

    // Actions
    switchRole,
    syncAuthenticatedUser,
    setActiveClient,
    addWater,
    addMeal,
    setMealLogs,
    getMealsForDate,
    getNutritionTotalsForDate,
    approveMeal,
    addCoachMealComment,
    createBooking,
    cancelBooking,
    canCancelOrReschedule,
    toggleSetComplete,
    updateClientTargets,
    calculateProgramEndDate,
    addNewClient,
    getClientProgramProgress,
    addExercise,
    addMetricEntry,
    submitStage1Onboarding,
    updateClientHealthStatus,
    submitWeeklyCheckin,
    reviewWeeklyCheckin,
    submitMonthlyAssessment,
    publishMonthlyReview,
    submitProgramReview,
    processClientRenewal,
    getPreviousExerciseSets,
    saveCompletedWorkout,
    reviewWorkoutSession,
    setWorkoutSessions
  }
}
