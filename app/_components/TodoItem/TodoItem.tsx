'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/app/_libs/supabase/client'
import type { Todo } from '@/app/_libs/types'
import styles from './TodoItem.module.css'

type Props = {
  todo: Todo
}

export default function TodoItem({ todo }: Props) {
  const router = useRouter()
  const supabase = createClient()
  const [loading, setLoading] = useState(false)

  async function toggleComplete() {
    setLoading(true)
    await supabase
      .from('todos')
      .update({ completed: !todo.completed })
      .eq('id', todo.id)
    setLoading(false)
    router.refresh()
  }

  async function handleDelete() {
    setLoading(true)
    await supabase.from('todos').delete().eq('id', todo.id)
    setLoading(false)
    router.refresh()
  }

  return (
    <li className={`${styles.item} ${todo.completed ? styles.completed : ''}`}>
      <button
        className={styles.checkbox}
        onClick={toggleComplete}
        disabled={loading}
        aria-label={todo.completed ? 'チェックを外す' : 'チェックする'}
      >
        {todo.completed ? '✅' : '⬜'}
      </button>
      <span className={styles.label}>{todo.title}</span>
      <button
        className={styles.deleteButton}
        onClick={handleDelete}
        disabled={loading}
        aria-label="削除"
      >
        ✕
      </button>
    </li>
  )
}
