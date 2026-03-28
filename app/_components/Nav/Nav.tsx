'use client'

import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { createClient } from '@/app/_libs/supabase/client'
import styles from './Nav.module.css'

const navItems = [
  { href: '/', label: 'ホーム', icon: '🏠' },
  { href: '/notes', label: 'ラブノート', icon: '💌' },
  { href: '/memories', label: '思い出', icon: '📷' },
  { href: '/todos', label: 'やりたいこと', icon: '✅' },
  { href: '/dates', label: '記念日', icon: '🎂' },
]

export default function Nav() {
  const pathname = usePathname()
  const router = useRouter()
  const supabase = createClient()

  async function handleLogout() {
    await supabase.auth.signOut()
    router.push('/auth/login')
    router.refresh()
  }

  return (
    <nav className={styles.nav}>
      <div className={styles.logo}>
        <Link href="/">💑 ふたりのきろく</Link>
      </div>

      <ul className={styles.links}>
        {navItems.map(({ href, label, icon }) => (
          <li key={href}>
            <Link
              href={href}
              className={`${styles.link} ${pathname === href ? styles.active : ''}`}
            >
              <span className={styles.icon}>{icon}</span>
              <span className={styles.label}>{label}</span>
            </Link>
          </li>
        ))}
      </ul>

      <button onClick={handleLogout} className={styles.logout}>
        ログアウト
      </button>
    </nav>
  )
}
