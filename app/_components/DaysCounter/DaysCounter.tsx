import dayjs from 'dayjs'
import styles from './DaysCounter.module.css'

type Props = {
  startDate: string | null
  partnerName: string | null
}

export default function DaysCounter({ startDate, partnerName }: Props) {
  if (!startDate) {
    return (
      <div className={styles.card}>
        <p className={styles.noDate}>記念日が設定されていません</p>
      </div>
    )
  }

  const start = dayjs(startDate)
  const today = dayjs()
  const days = today.diff(start, 'day')

  return (
    <div className={styles.card}>
      <p className={styles.label}>
        {partnerName ? `${partnerName}とふたりで` : 'ふたりで'}
      </p>
      <div className={styles.counter}>
        <span className={styles.days}>{days.toLocaleString()}</span>
        <span className={styles.unit}>日</span>
      </div>
      <p className={styles.since}>
        {start.format('YYYY年M月D日')} から
      </p>
    </div>
  )
}
