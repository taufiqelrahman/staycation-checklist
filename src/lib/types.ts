export interface Profile {
  id: string
  email: string | null
  name: string | null
  avatar_url: string | null
}

/** A checklist template, e.g. "Mudik" or "Staycation" */
export interface Checklist {
  id: string
  title: string
  created_by: string | null
  created_at: string
  updated_by: string | null
  updated_at: string
}

export interface ChecklistItem {
  id: string
  checklist_id: string
  text: string
  created_by: string | null
  created_at: string
  updated_by: string | null
  updated_at: string
}

/** One trip, created by starting a template */
export interface Trip {
  id: string
  checklist_id: string | null
  title: string
  created_by: string | null
  created_at: string
  updated_by: string | null
  updated_at: string
}

export interface TripItem {
  id: string
  trip_id: string
  text: string
  is_done: boolean
  done_by: string | null
  done_at: string | null
  created_by: string | null
  created_at: string
  updated_by: string | null
  updated_at: string
}
