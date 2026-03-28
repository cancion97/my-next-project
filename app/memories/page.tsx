import { redirect } from 'next/navigation'
import { createClient } from '@/app/_libs/supabase/server'
import AppLayout from '@/app/_components/AppLayout/AppLayout'
import MemoryCard from '@/app/_components/MemoryCard/MemoryCard'
import MemoryForm from './MemoryForm'
import styles from './page.module.css'

export default async function MemoriesPage() {
  const supabase = createClient()

  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/auth/login')

  const { data: profile } = await supabase
    .from('profiles')
    .select('couple_id')
    .eq('id', user.id)
    .single()

  if (!profile?.couple_id) redirect('/connect')

  const { data: memories } = await supabase
    .from('memories')
    .select('*')
    .eq('couple_id', profile.couple_id)
    .order('memory_date', { ascending: false })

  return (
    <AppLayout>
      <div className={styles.page}>
        <h1 className={styles.title}>📷 思い出</h1>
        <MemoryForm coupleId={profile.couple_id} createdBy={user.id} />

        {memories && memories.length > 0 ? (
          <div className={styles.grid}>
            {memories.map((memory) => (
              <MemoryCard key={memory.id} memory={memory} />
            ))}
          </div>
        ) : (
          <p className={styles.empty}>まだ思い出がありません。最初の思い出を追加しよう！</p>
        )}
      </div>
    </AppLayout>
  )
}
