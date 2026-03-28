import dayjs from 'dayjs'
import type { LoveNote } from '@/app/_libs/types'
import styles from './NoteCard.module.css'

type Props = {
  note: LoveNote & { sender?: { display_name: string | null } }
  isOwn: boolean
}

export default function NoteCard({ note, isOwn }: Props) {
  return (
    <div className={`${styles.card} ${isOwn ? styles.own : styles.theirs}`}>
      <p className={styles.from}>
        {isOwn ? 'あなたから' : `${note.sender?.display_name ?? '相手'} から`}
      </p>
      <p className={styles.content}>{note.content}</p>
      <p className={styles.date}>
        {dayjs(note.created_at).format('YYYY年M月D日 H:mm')}
      </p>
    </div>
  )
}
