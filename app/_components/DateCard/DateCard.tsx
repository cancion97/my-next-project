import dayjs from 'dayjs'
import type { SpecialDate } from '@/app/_libs/types'
import styles from './DateCard.module.css'

type Props = {
  specialDate: SpecialDate
}

function getDaysUntil(dateStr: string, recurring: boolean): number {
  const today = dayjs().startOf('day')
  let target = dayjs(dateStr)

  if (recurring) {
    // 今年の日付
    target = target.year(today.year())
    if (target.isBefore(today)) {
      target = target.add(1, 'year')
    }
  }

  return target.diff(today, 'day')
}

export default function DateCard({ specialDate }: Props) {
  const daysUntil = getDaysUntil(specialDate.date, specialDate.recurring)
  const formattedDate = dayjs(specialDate.date).format(
    specialDate.recurring ? 'M月D日' : 'YYYY年M月D日'
  )

  return (
    <div className={`${styles.card} ${daysUntil <= 7 ? styles.soon : ''}`}>
      <div className={styles.countdown}>
        {daysUntil === 0 ? (
          <span className={styles.today}>今日！</span>
        ) : (
          <>
            <span className={styles.days}>{daysUntil}</span>
            <span className={styles.daysLabel}>日後</span>
          </>
        )}
      </div>
      <div className={styles.info}>
        <h3 className={styles.title}>{specialDate.title}</h3>
        <p className={styles.date}>{formattedDate}</p>
        {specialDate.description && (
          <p className={styles.description}>{specialDate.description}</p>
        )}
      </div>
    </div>
  )
}
