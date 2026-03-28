export type Profile = {
  id: string
  username: string
  display_name: string | null
  partner_id: string | null
  couple_id: string | null
  relationship_start_date: string | null
  created_at: string
}

export type LoveNote = {
  id: string
  couple_id: string
  sender_id: string
  content: string
  created_at: string
  sender?: Pick<Profile, 'display_name' | 'username'>
}

export type Memory = {
  id: string
  couple_id: string
  title: string
  description: string | null
  memory_date: string | null
  image_url: string | null
  created_by: string
  created_at: string
}

export type Todo = {
  id: string
  couple_id: string
  title: string
  completed: boolean
  created_by: string
  created_at: string
}

export type SpecialDate = {
  id: string
  couple_id: string
  title: string
  date: string
  description: string | null
  recurring: boolean
  created_by: string
  created_at: string
}
