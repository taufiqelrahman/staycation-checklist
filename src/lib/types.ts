/** A checklist template, addressed by its share_code (used in the URL /c/<share_code>). */
export interface Checklist {
  id: string
  share_code: string
  title: string
  created_by_name: string
  created_at: string
  updated_by_name: string
  updated_at: string
}

/** Row returned by list_my_checklists() */
export interface MyChecklist {
  share_code: string
  title: string
  created_at: string
}

export interface ChecklistItem {
  id: string
  seq: number
  checklist_id: string
  text: string
  created_by_name: string
  created_at: string
  updated_by_name: string
  updated_at: string
}

/** A trip is one run of a checklist, addressed by its UUID (used in /t/<id>). */
export interface Trip {
  id: string
  checklist_id: string | null
  title: string
  created_by_name: string
  created_at: string
  updated_by_name: string
  updated_at: string
}

export interface TripSummary extends Trip {
  total: number
  done: number
}

export interface TripItem {
  id: string
  seq: number
  trip_id: string
  text: string
  is_done: boolean
  done_by_name: string | null
  done_at: string | null
  created_by_name: string
  created_at: string
  updated_by_name: string
  updated_at: string
}

export interface ChecklistDetail {
  checklist: Checklist
  items: ChecklistItem[]
  trips: TripSummary[]
}

export interface TripDetail {
  trip: Trip & { checklist_code: string | null }
  items: TripItem[]
}
