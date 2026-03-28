import { redirect } from 'next/navigation'
import { createClient } from '@/app/_libs/supabase/server'
import AppLayout from '@/app/_components/AppLayout/AppLayout'
import TodoItem from '@/app/_components/TodoItem/TodoItem'
import TodoForm from './TodoForm'
import styles from './page.module.css'

export default async function TodosPage() {
  const supabase = createClient()

  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/auth/login')

  const { data: profile } = await supabase
    .from('profiles')
    .select('couple_id')
    .eq('id', user.id)
    .single()

  if (!profile?.couple_id) redirect('/connect')

  const { data: todos } = await supabase
    .from('todos')
    .select('*')
    .eq('couple_id', profile.couple_id)
    .order('created_at', { ascending: true })

  const pending = todos?.filter((t) => !t.completed) ?? []
  const done = todos?.filter((t) => t.completed) ?? []

  return (
    <AppLayout>
      <div className={styles.page}>
        <h1 className={styles.title}>✅ やりたいこと</h1>
        <TodoForm coupleId={profile.couple_id} createdBy={user.id} />

        {pending.length > 0 && (
          <section>
            <h2 className={styles.sectionLabel}>やること ({pending.length})</h2>
            <ul className={styles.list}>
              {pending.map((todo) => (
                <TodoItem key={todo.id} todo={todo} />
              ))}
            </ul>
          </section>
        )}

        {done.length > 0 && (
          <section>
            <h2 className={styles.sectionLabel}>達成済み ({done.length})</h2>
            <ul className={styles.list}>
              {done.map((todo) => (
                <TodoItem key={todo.id} todo={todo} />
              ))}
            </ul>
          </section>
        )}

        {(!todos || todos.length === 0) && (
          <p className={styles.empty}>まだ何もありません。ふたりでやりたいことを追加しよう！</p>
        )}
      </div>
    </AppLayout>
  )
}
