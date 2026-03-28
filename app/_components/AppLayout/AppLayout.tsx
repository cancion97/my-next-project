import Nav from '../Nav/Nav'
import styles from './AppLayout.module.css'

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className={styles.wrapper}>
      <Nav />
      <main className={styles.main}>{children}</main>
    </div>
  )
}
