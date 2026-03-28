import { redirect } from 'next/navigation'
import { createClient } from '@/app/_libs/supabase/server'
import AppLayout from '@/app/_components/AppLayout/AppLayout'
import NoteCard from '@/app/_components/NoteCard/NoteCard'
import NoteForm from './NoteForm'
import styles from './page.module.css'

export default async function NotesPage() {
  const supabase = createClient()

  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/auth/login')

  const { data: profile } = await supabase
    .from('profiles')
    .select('couple_id')
    .eq('id', user.id)
    .single()

  if (!profile?.couple_id) redirect('/connect')

  const { data: notes } = await supabase
    .from('love_notes')
    .select('*, sender:sender_id(display_name)')
    .eq('couple_id', profile.couple_id)
    .order('created_at', { ascending: false })

  return (
    <AppLayout>
      <div className={styles.page}>
        <h1 className={styles.title}>💌 ラブノート</h1>
        <NoteForm coupleId={profile.couple_id} senderId={user.id} />

        <div className={styles.notes}>
          {notes && notes.length > 0 ? (
            notes.map((note) => (
              <NoteCard
                key={note.id}
                note={note}
                isOwn={note.sender_id === user.id}
              />
            ))
          ) : (
            <p className={styles.empty}>まだノートがありません。最初のメッセージを送ろう！</p>
          )}
        </div>
      </div>
    </AppLayout>
  )
}
