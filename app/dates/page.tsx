import { redirect } from 'next/navigation'
import { createClient } from '@/app/_libs/supabase/server'
import AppLayout from '@/app/_components/AppLayout/AppLayout'
import DateCard from '@/app/_components/DateCard/DateCard'
import DateForm from './DateForm'
import styles from './page.module.css'

export default async function DatesPage() {
  const supabase = createClient()

  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/auth/login')

  const { data: profile } = await supabase
    .from('profiles')
    .select('couple_id')
    .eq('id', user.id)
    .single()

  if (!profile?.couple_id) redirect('/connect')

  const { data: dates } = await supabase
    .from('special_dates')
    .select('*')
    .eq('couple_id', profile.couple_id)
    .order('date', { ascending: true })

  return (
    <AppLayout>
      <div className={styles.page}>
        <h1 className={styles.title}>🎂 記念日</h1>
        <DateForm coupleId={profile.couple_id} createdBy={user.id} />

        {dates && dates.length > 0 ? (
          <ul className={styles.list}>
            {dates.map((d) => (
              <DateCard key={d.id} specialDate={d} />
            ))}
          </ul>
        ) : (
          <p className={styles.empty}>まだ記念日がありません。大切な日を登録しよう！</p>
        )}
      </div>
    </AppLayout>
  )
}
