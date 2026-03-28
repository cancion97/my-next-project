'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/app/_libs/supabase/client'
import styles from './NoteForm.module.css'

type Props = {
  coupleId: string
  senderId: string
}

export default function NoteForm({ coupleId, senderId }: Props) {
  const router = useRouter()
  const supabase = createClient()
  const [content, setContent] = useState('')
  const [loading, setLoading] = useState(false)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!content.trim()) return

    setLoading(true)
    await supabase.from('love_notes').insert({
      couple_id: coupleId,
      sender_id: senderId,
      content: content.trim(),
    })

    setContent('')
    setLoading(false)
    router.refresh()
  }

  return (
    <form onSubmit={handleSubmit} className={styles.form}>
      <textarea
        value={content}
        onChange={(e) => setContent(e.target.value)}
        placeholder="気持ちを伝えよう..."
        className={styles.textarea}
        rows={3}
        required
      />
      <button type="submit" className={styles.button} disabled={loading || !content.trim()}>
        {loading ? '送信中...' : '送る 💌'}
      </button>
    </form>
  )
}
