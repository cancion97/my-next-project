'use client'

export const dynamic = 'force-dynamic'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/app/_libs/supabase/client'
import type { Profile } from '@/app/_libs/types'
import styles from './page.module.css'

export default function ConnectPage() {
  const router = useRouter()
  const supabase = createClient()

  const [profile, setProfile] = useState<Profile | null>(null)
  const [partnerUsername, setPartnerUsername] = useState('')
  const [startDate, setStartDate] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    async function load() {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) return

      const { data } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', user.id)
        .single()

      setProfile(data)

      if (data?.couple_id) {
        router.push('/')
      }
    }
    load()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  async function handleConnect(e: React.FormEvent) {
    e.preventDefault()
    setError(null)
    setLoading(true)

    if (!profile) return

    // パートナーを検索
    const { data: partner } = await supabase
      .from('profiles')
      .select('*')
      .eq('username', partnerUsername.trim())
      .single()

    if (!partner) {
      setError('そのユーザー名が見つかりません')
      setLoading(false)
      return
    }

    if (partner.id === profile.id) {
      setError('自分自身とは連携できません')
      setLoading(false)
      return
    }

    if (partner.couple_id) {
      setError('そのユーザーはすでに別の方と連携済みです')
      setLoading(false)
      return
    }

    // couple_id を生成（両ユーザーIDをソートして結合）
    const coupleId = [profile.id, partner.id].sort().join('_')

    // 両方のプロフィールを更新
    const updates = [
      supabase.from('profiles').update({
        partner_id: partner.id,
        couple_id: coupleId,
        relationship_start_date: startDate || null,
      }).eq('id', profile.id),
      supabase.from('profiles').update({
        partner_id: profile.id,
        couple_id: coupleId,
        relationship_start_date: startDate || null,
      }).eq('id', partner.id),
    ]

    const results = await Promise.all(updates)
    const hasError = results.some(r => r.error)

    if (hasError) {
      setError('連携に失敗しました。もう一度お試しください')
      setLoading(false)
      return
    }

    router.push('/')
    router.refresh()
  }

  return (
    <div className={styles.container}>
      <div className={styles.card}>
        <div className={styles.heart}>💑</div>
        <h1 className={styles.title}>パートナーと繋がろう</h1>
        <p className={styles.desc}>
          あなたのユーザー名は <strong className={styles.username}>{profile?.username}</strong> です。
          <br />
          相手にこのユーザー名を教えてから、相手のユーザー名を入力してください。
        </p>

        <form onSubmit={handleConnect} className={styles.form}>
          <div className={styles.field}>
            <label htmlFor="partnerUsername" className={styles.label}>
              パートナーのユーザー名
            </label>
            <input
              id="partnerUsername"
              type="text"
              value={partnerUsername}
              onChange={(e) => setPartnerUsername(e.target.value)}
              className={styles.input}
              placeholder="partner_username"
              required
            />
          </div>

          <div className={styles.field}>
            <label htmlFor="startDate" className={styles.label}>
              付き合い始めた日（任意）
            </label>
            <input
              id="startDate"
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className={styles.input}
            />
          </div>

          {error && <p className={styles.error}>{error}</p>}

          <button type="submit" className={styles.button} disabled={loading}>
            {loading ? '連携中...' : '連携する ♥'}
          </button>
        </form>
      </div>
    </div>
  )
}
