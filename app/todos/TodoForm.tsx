'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/app/_libs/supabase/client'
import styles from './TodoForm.module.css'

type Props = {
  coupleId: string
  createdBy: string
}

export default function TodoForm({ coupleId, createdBy }: Props) {
  const router = useRouter()
  const supabase = createClient()
  const [title, setTitle] = useState('')
  const [loading, setLoading] = useState(false)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!title.trim()) return
    setLoading(true)

    await supabase.from('todos').insert({
      couple_id: coupleId,
      title: title.trim(),
      created_by: createdBy,
    })

    setTitle('')
    setLoading(false)
    router.refresh()
  }

  return (
    <form onSubmit={handleSubmit} className={styles.form}>
      <input
        type="text"
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        placeholder="やりたいことを入力..."
        className={styles.input}
        required
      />
      <button type="submit" className={styles.button} disabled={loading || !title.trim()}>
        追加
      </button>
    </form>
  )
}
