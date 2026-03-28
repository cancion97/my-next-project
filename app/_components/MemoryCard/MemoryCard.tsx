import Image from 'next/image'
import dayjs from 'dayjs'
import type { Memory } from '@/app/_libs/types'
import styles from './MemoryCard.module.css'

type Props = {
  memory: Memory
}

export default function MemoryCard({ memory }: Props) {
  return (
    <div className={styles.card}>
      {memory.image_url && (
        <div className={styles.imageWrapper}>
          <Image
            src={memory.image_url}
            alt={memory.title}
            fill
            className={styles.image}
            sizes="(max-width: 640px) 100vw, 300px"
          />
        </div>
      )}
      <div className={styles.body}>
        <h3 className={styles.title}>{memory.title}</h3>
        {memory.memory_date && (
          <p className={styles.date}>
            📅 {dayjs(memory.memory_date).format('YYYY年M月D日')}
          </p>
        )}
        {memory.description && (
          <p className={styles.description}>{memory.description}</p>
        )}
      </div>
    </div>
  )
}
