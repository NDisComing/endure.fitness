import { defineEventHandler, readBody, createError } from 'h3'
import { createClient } from '@supabase/supabase-js'

interface LeadPayload {
  full_name: string
  email: string
  phone?: string
  primary_goal: string
  gender: 'Male' | 'Female' | 'Other'
  age: number
  height_cm: number
  weight_kg: number
  target_weight_kg?: number | null
  activity_level: string
  training_days: string
  biggest_challenge: string
  preferred_duration: '3 Months' | '6 Months' | '12 Months'
}

function computeBlueprint(input: LeadPayload) {
  const weight = Math.max(35, Math.min(250, Number(input.weight_kg) || 70))
  const height = Math.max(120, Math.min(230, Number(input.height_cm) || 170))
  const age = Math.max(16, Math.min(85, Number(input.age) || 30))

  // Mifflin-St Jeor BMR
  const sexOffset = input.gender === 'Male' ? 5 : input.gender === 'Female' ? -161 : -78
  const bmr = 10 * weight + 6.25 * height - 5 * age + sexOffset

  const activityMultiplierMap: Record<string, number> = {
    Sedentary: 1.25,
    'Lightly Active': 1.4,
    'Moderately Active': 1.55,
    'Very Active': 1.7
  }
  const mult = activityMultiplierMap[input.activity_level] || 1.35
  const maintenanceCalories = Math.round((bmr * mult) / 10) * 10

  // Goal-based calorie adjustment
  let targetCalories = maintenanceCalories
  let paceText = 'Steady strength & body recomposition'
  if (input.primary_goal.includes('Fat Loss') || input.primary_goal.includes('Weight Loss')) {
    targetCalories = Math.max(1250, Math.round((maintenanceCalories - 400) / 10) * 10)
    paceText = '~0.35 – 0.55 kg / week sustainable fat loss'
  } else if (input.primary_goal.includes('Discipline') || input.primary_goal.includes('Consistency')) {
    const wantsWeightLoss = input.target_weight_kg && input.target_weight_kg < weight
    targetCalories = wantsWeightLoss
      ? Math.max(1300, Math.round((maintenanceCalories - 250) / 10) * 10)
      : maintenanceCalories
    paceText = 'Structured weekly accountability & unbreakable fitness habits'
  } else if (input.primary_goal.includes('Recomposition')) {
    targetCalories = Math.max(1350, Math.round((maintenanceCalories - 200) / 10) * 10)
    paceText = 'Gradual fat reduction while building lean muscle'
  } else if (input.primary_goal.includes('Muscle')) {
    targetCalories = Math.round((maintenanceCalories + 220) / 10) * 10
    paceText = 'Lean muscle gain with minimal fat spillover'
  }

  // Macros (protein anchored to body weight, balanced fats & carbs)
  const proteinMultiplier = input.primary_goal.includes('Fat') ? 1.8 : 1.7
  const targetProtein = Math.round(Math.min(220, Math.max(95, weight * proteinMultiplier)))
  const targetFat = Math.round(Math.max(45, (targetCalories * 0.27) / 9))
  const remainingCals = Math.max(200, targetCalories - targetProtein * 4 - targetFat * 9)
  const targetCarbs = Math.round(remainingCals / 4)

  const dailySteps =
    input.activity_level === 'Sedentary'
      ? 7500
      : input.activity_level === 'Lightly Active'
        ? 8500
        : 10000

  const splitMap: Record<string, string> = {
    '2 Days': 'Full Body A / B (2x/wk)',
    '3 Days': 'Full Body Strength (3x/wk)',
    '4 Days': 'Upper / Lower Split (4x/wk)',
    '5+ Days': 'Individualised Split (5x/wk)'
  }
  const recommendedSplit = splitMap[input.training_days] || 'Full Body Strength (3x/wk)'

  const challengeTips: Record<string, string> = {
    'Busy work schedule': 'We will keep workouts to 40–45 minutes and build high-protein grab-and-go Malaysian meal swaps so work never derails your week.',
    'Eating out too often': 'No bland meal prep required — Coach Yondy gives you practical hawker, mamak, and restaurant ordering guides that fit your calorie target.',
    'Late-night snacking': 'We will shift your protein and fibre earlier in the day and leave a planned evening buffer so cravings disappear naturally.',
    'Difficulty staying consistent': 'Your Sunday Weekly Check-in + Coach Yondy accountability loop keeps you locked in past Week 2 when motivation fades.',
    'No clear workout plan': 'Every session comes with demo videos, exact sets/reps, and progressive overload tracking right inside your phone app.'
  }

  const coachNote =
    input.primary_goal.includes('Discipline') || input.primary_goal.includes('Consistency')
      ? 'Most people know what to do — they just need structured accountability. With weekly Sunday check-ins, daily meal & workout logs, and Coach Yondy tracking your adherence every week, you will stay consistent long after motivation fades.'
      : challengeTips[input.biggest_challenge] ||
        'Coach Yondy will fine-tune these starting numbers during your 1-on-1 onboarding consultation based on your real food log and recovery.'

  return {
    maintenance_calories: maintenanceCalories,
    target_calories: targetCalories,
    target_protein: targetProtein,
    target_carbs: targetCarbs,
    target_fat: targetFat,
    daily_steps: dailySteps,
    recommended_split: recommendedSplit,
    estimated_pace: paceText,
    coach_note: coachNote
  }
}

export default defineEventHandler(async (event) => {
  const body = await readBody<LeadPayload>(event)

  if (!body?.full_name?.trim() || !body?.email?.trim() || !body?.weight_kg || !body?.height_cm) {
    throw createError({ statusCode: 400, statusMessage: 'Missing required assessment fields.' })
  }

  const blueprint = computeBlueprint(body)
  const config = useRuntimeConfig()
  const supabaseUrl = config.public.supabaseUrl as string
  const supabaseKey = (config.supabaseSecretKey || config.public.supabasePublishableKey) as string

  let savedToSupabase = false
  if (supabaseUrl && supabaseKey && !supabaseUrl.includes('your-project')) {
    try {
      const supabase = createClient(supabaseUrl, supabaseKey)
      const { error } = await supabase.from('assessment_leads').insert({
        full_name: body.full_name.trim(),
        email: body.email.trim().toLowerCase(),
        phone: body.phone?.trim() || null,
        primary_goal: body.primary_goal,
        gender: body.gender,
        age: Number(body.age) || 30,
        height_cm: Number(body.height_cm),
        weight_kg: Number(body.weight_kg),
        target_weight_kg: body.target_weight_kg ? Number(body.target_weight_kg) : null,
        activity_level: body.activity_level,
        training_days: body.training_days,
        biggest_challenge: body.biggest_challenge,
        preferred_duration: body.preferred_duration || '3 Months',
        blueprint,
        lead_status: 'new'
      })
      if (!error) savedToSupabase = true
      else console.warn('[Assessment Lead] Supabase insert warning:', error.message)
    } catch (err) {
      console.warn('[Assessment Lead] Supabase error:', err)
    }
  }

  // Optional automated email via Resend API (zero extra npm dependencies)
  let emailSent = false
  const resendApiKey = config.resendApiKey as string
  const resendFrom = (config.resendFromEmail as string) || 'Endure Fitness <onboarding@resend.dev>'
  const origin = event.node.req.headers.origin || 'https://endurefitness.vercel.app'
  const signupUrl = `${origin}/login?mode=signup&email=${encodeURIComponent(body.email.trim())}&name=${encodeURIComponent(body.full_name.trim())}`

  if (resendApiKey) {
    try {
      const html = `
        <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; max-width: 540px; margin: 0 auto; background: #FFFCF4; color: #010736; border-radius: 20px; overflow: hidden; border: 1px solid #e5e0d0;">
          <div style="background: #010736; color: #FFFFFF; padding: 28px 24px;">
            <p style="margin: 0; font-size: 11px; letter-spacing: 2px; text-transform: uppercase; color: #FCF1D0;">Endure Fitness · Online Personal Training</p>
            <h1 style="margin: 8px 0 0; font-size: 24px;">${body.full_name.split(' ')[0]}'s Personalised Blueprint</h1>
          </div>
          <div style="padding: 24px;">
            <p style="font-size: 14px; line-height: 1.6;">Thanks for completing your 60-second assessment! Here are your estimated starting targets for <strong>${body.primary_goal}</strong> (${body.preferred_duration}):</p>
            <table style="width: 100%; border-collapse: collapse; margin: 16px 0; font-size: 14px;">
              <tr><td style="padding: 10px; background: #fff; border: 1px solid #eee;"><strong>Daily Calories</strong></td><td style="padding: 10px; background: #fff; border: 1px solid #eee; text-align: right; color: #22396F;"><strong>${blueprint.target_calories} kcal</strong></td></tr>
              <tr><td style="padding: 10px; background: #fff; border: 1px solid #eee;"><strong>Daily Protein / Carbs / Fat</strong></td><td style="padding: 10px; background: #fff; border: 1px solid #eee; text-align: right;">${blueprint.target_protein}g P · ${blueprint.target_carbs}g C · ${blueprint.target_fat}g F</td></tr>
              <tr><td style="padding: 10px; background: #fff; border: 1px solid #eee;"><strong>Daily Step Target</strong></td><td style="padding: 10px; background: #fff; border: 1px solid #eee; text-align: right;">${blueprint.daily_steps.toLocaleString()} steps/day</td></tr>
              <tr><td style="padding: 10px; background: #fff; border: 1px solid #eee;"><strong>Recommended Split</strong></td><td style="padding: 10px; background: #fff; border: 1px solid #eee; text-align: right;">${blueprint.recommended_split}</td></tr>
            </table>
            <p style="font-size: 13px; background: #FCF1D0; padding: 14px; border-radius: 12px; line-height: 1.5;"><strong>Coach Yondy's Note:</strong> ${blueprint.coach_note}</p>
            <div style="text-align: center; margin-top: 24px;">
              <a href="${signupUrl}" style="display: inline-block; background: #010736; color: #ffffff; text-decoration: none; font-weight: 700; padding: 14px 28px; border-radius: 12px; font-size: 14px;">Create Your Account & Start Coaching →</a>
            </div>
            <p style="font-size: 11px; color: #667; margin-top: 20px;">*These numbers are an initial estimate. Coach Yondy refines your plan after your full health screening and consultation.</p>
          </div>
        </div>
      `

      const emailRes = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${resendApiKey}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          from: resendFrom,
          to: [body.email.trim()],
          subject: `${body.full_name.split(' ')[0]}, here is your Endure Fitness Personalised Blueprint`,
          html
        })
      })
      emailSent = emailRes.ok
    } catch (err) {
      console.warn('[Assessment Lead] Resend email error:', err)
    }
  }

  return {
    success: true,
    blueprint,
    savedToSupabase,
    emailSent
  }
})
