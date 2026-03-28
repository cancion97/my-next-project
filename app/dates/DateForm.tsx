'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/app/_libs/supabase/client'
import styles from './DateForm.module.css'

type Props = {
  coupleId: string
  createdBy: string
}

export default function DateForm({ coupleId, createdBy }: Props) {
  const router = useRouter()
  const supabase = createClient()

  const [open, setOpen] = useState(false)
  const [title, setTitle] = useState('')
  const [date, setDate] = useState('')
  const [description, setDescription] = useState('')
  const [recurring, setRecurring] = useState(true)
  const [loading, setLoading] = useState(false)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!title.trim() || !date) return
    setLoading(true)

    await supabase.from('special_dates').insert({
      couple_id: coupleId,
      title: title.trim(),
      date,
      description: description.trim() || null,
      recurring,
      created_by: createdBy,
    })

    setTitle('')
    setDate('')
    setDescription('')
    setRecurring(true)
    setOpen(false)
    setLoading(false)
    router.refresh()
  }

  if (!open) {
    return (
      <button className={styles.addButton} onClick={() => setOpen(true)}>
        ＋ 記念日を追加
      </button>
    )
  }

  return (
    <form onSubmit={handleSubmit} className={styles.form}>
      <div className={styles.field}>
        <label className={styles.label}>タイトル</label>
        <input
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          className={styles.input}
          placeholder="例：付き合った記念日"
          required
        />
      </div>

      <div className={styles.field}>
        <label className={styles.label}>日付</label>
        <input
          type="date"
          value={date}
          onChange={(e) => setDate(e.target.value)}
          className={styles.input}
          required
        />
      </div>

      <div className={styles.field}>
        <label className={styles.label}>メモ（任意）</label>
        <input
          type="text"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          className={styles.input}
          placeholder="例：初めて会った場所"
        />
      </div>

      <label className={styles.checkboxLabel}>
        <input
          type="checkbox"
          checked={recurring}
          onChange={(e) => setRecurring(e.target.checked)}
          className={styles.checkbox}
        />
        毎年繰り返す
      </label>

      <div className={styles.actions}>
        <button type="button" className={styles.cancelButton} onClick={() => setOpen(false)}>
          キャンセル
        </button>
        <button type="submit" className={styles.submitButton} disabled={loading}>
          {loading ? '保存中...' : '保存する'}
        </button>
      </div>
    </form>
  )
}
