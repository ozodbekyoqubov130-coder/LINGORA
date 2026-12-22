import { Placement } from '@/components/placement'
import { requireLearner } from '@/lib/supabase'

export default async function Page() {
  const { db, profile } = await requireLearner()
  const { data } = await db.from('assessments').select('id,completed_at').eq('user_id', profile.id)
  return <div className="pt-6 sm:pt-12"><Placement accent={profile.accent} resuming={!!data?.some((a) => !a.completed_at)} /></div>
}
