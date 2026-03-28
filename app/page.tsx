import { redirect } from 'next/navigation'
import Link from 'next/link'
import { createClient } from '@/app/_libs/supabase/server'
import AppLayout from '@/app/_components/AppLayout/AppLayout'
import DaysCounter from '@/app/_components/DaysCounter/DaysCounter'
import styles from './page.module.css'

export default async function DashboardPage() {
  const supabase = createClient()

  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/auth/login')

  const { data: profile } = await supabase
    .from('profiles')
    .select('*, partner:partner_id(display_name, username)')
    .eq('id', user.id)
    .single()

  if (!profile?.couple_id) redirect('/connect')

  // 最新のラブノート1件
  const { data: latestNote } = await supabase
    .from('love_notes')
    .select('*, sender:sender_id(display_name)')
    .eq('couple_id', profile.couple_id)
    .order('created_at', { ascending: false })
    .limit(1)
    .single()

  // 直近の記念日（今日以降）
  const today = new Date().toISOString().split('T')[0]
  const { data: upcomingDates } = await supabase
    .from('special_dates')
    .select('*')
    .eq('couple_id', profile.couple_id)
    .gte('date', today)
    .order('date', { ascending: true })
    .limit(3)

  const partner = profile.partner as { display_name: string | null; username: string } | null

  const quickLinks = [
    { href: '/notes', label: 'ラブノートを書く', icon: '💌' },
    { href: '/memories', label: '思い出を追加', icon: '📷' },
    { href: '/todos', label: 'やりたいことを追加', icon: '✅' },
    { href: '/dates', label: '記念日を登録', icon: '🎂' },
  ]

  return (
    <AppLayout>
      <div className={styles.page}>
        <DaysCounter
          startDate={profile.relationship_start_date}
          partnerName={partner?.display_name ?? null}
        />

        <div className={styles.grid}>
          {latestNote && (
            <div className={styles.section}>
              <h2 className={styles.sectionTitle}>💌 最新のラブノート</h2>
              <div className={styles.notePreview}>
                <p className={styles.noteFrom}>
                  {(latestNote.sender as { display_name: string | null })?.display_name ?? '相手'} より
                </p>
                <p className={styles.noteContent}>{latestNote.content}</p>
                <Link href="/notes" className={styles.moreLink}>すべて見る →</Link>
              </div>
            </div>
          )}

          {upcomingDates && upcomingDates.length > 0 && (
            <div className={styles.section}>
              <h2 className={styles.sectionTitle}>🎂 近い記念日</h2>
              <ul className={styles.dateList}>
                {upcomingDates.map((d) => (
                  <li key={d.id} className={styles.dateItem}>
                    <span className={styles.dateTitle}>{d.title}</span>
                    <span className={styles.dateValue}>
                      {new Date(d.date).toLocaleDateString('ja-JP', { month: 'long', day: 'numeric' })}
                    </span>
                  </li>
                ))}
              </ul>
              <Link href="/dates" className={styles.moreLink}>すべて見る →</Link>
            </div>
          )}
        </div>

        <div className={styles.quickLinks}>
          <h2 className={styles.sectionTitle}>クイックアクション</h2>
          <div className={styles.quickGrid}>
            {quickLinks.map(({ href, label, icon }) => (
              <Link key={href} href={href} className={styles.quickCard}>
                <span className={styles.quickIcon}>{icon}</span>
                <span className={styles.quickLabel}>{label}</span>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </AppLayout>
  )
}
