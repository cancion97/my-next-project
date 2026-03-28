'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/app/_libs/supabase/client'
import styles from './MemoryForm.module.css'

type Props = {
  coupleId: string
  createdBy: string
}

export default function MemoryForm({ coupleId, createdBy }: Props) {
  const router = useRouter()
  const supabase = createClient()

  const [open, setOpen] = useState(false)
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [memoryDate, setMemoryDate] = useState('')
  const [file, setFile] = useState<File | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!title.trim()) return
    setLoading(true)
    setError(null)

    let imageUrl: string | null = null

    if (file) {
      const ext = file.name.split('.').pop()
      const path = `${coupleId}/${Date.now()}.${ext}`
      const { error: uploadError } = await supabase.storage
        .from('memories')
        .upload(path, file, { upsert: false })

      if (uploadError) {
        setError('画像のアップロードに失敗しました')
        setLoading(false)
        return
      }

      const { data: urlData } = supabase.storage.from('memories').getPublicUrl(path)
      imageUrl = urlData.publicUrl
    }

    await supabase.from('memories').insert({
      couple_id: coupleId,
      title: title.trim(),
      description: description.trim() || null,
      memory_date: memoryDate || null,
      image_url: imageUrl,
      created_by: createdBy,
    })

    setTitle('')
    setDescription('')
    setMemoryDate('')
    setFile(null)
    setOpen(false)
    setLoading(false)
    router.refresh()
  }

  if (!open) {
    return (
      <button className={styles.addButton} onClick={() => setOpen(true)}>
        ＋ 思い出を追加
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
          placeholder="例：初めてのデート"
          required
        />
      </div>

      <div className={styles.field}>
        <label className={styles.label}>日付</label>
        <input
          type="date"
          value={memoryDate}
          onChange={(e) => setMemoryDate(e.target.value)}
          className={styles.input}
        />
      </div>

      <div className={styles.field}>
        <label className={styles.label}>メモ</label>
        <textarea
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          className={styles.textarea}
          placeholder="その時のことを書いてみよう..."
          rows={3}
        />
      </div>

      <div className={styles.field}>
        <label className={styles.label}>写真</label>
        <input
          type="file"
          accept="image/*"
          onChange={(e) => setFile(e.target.files?.[0] ?? null)}
          className={styles.fileInput}
        />
      </div>

      {error && <p className={styles.error}>{error}</p>}

      <div className={styles.actions}>
        <button
          type="button"
          className={styles.cancelButton}
          onClick={() => setOpen(false)}
        >
          キャンセル
        </button>
        <button type="submit" className={styles.submitButton} disabled={loading}>
          {loading ? '保存中...' : '保存する'}
        </button>
      </div>
    </form>
  )
}
