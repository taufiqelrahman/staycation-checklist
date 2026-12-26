import { supabase } from './supabase'
import { getAuthorName } from './identity'
import type { ChecklistDetail, MyChecklist, TripDetail } from './types'

/**
 * All data access goes through Postgres functions (see supabase/schema.sql).
 * Tables are not readable directly by the anon key.
 */
async function rpc<T>(name: string, args: Record<string, unknown>): Promise<T> {
  const { data, error } = await supabase.rpc(name, args)
  if (error) throw new Error(error.message)
  return data as T
}

const author = () => getAuthorName()

// ---------- Checklists ----------

/** Returns the new checklist's share_code. */
export function createChecklist(title: string): Promise<string> {
  return rpc<string>('create_checklist', { p_title: title, p_author: author() })
}

/** Checklists created while signed in with Google. Empty for guests. */
export function listMyChecklists(): Promise<MyChecklist[]> {
  return rpc<MyChecklist[]>('list_my_checklists', {})
}

export function getChecklist(code: string): Promise<ChecklistDetail> {
  return rpc<ChecklistDetail>('get_checklist', { p_code: code })
}

export function renameChecklist(code: string, title: string): Promise<void> {
  return rpc<void>('rename_checklist', { p_code: code, p_title: title, p_author: author() })
}

export function deleteChecklist(code: string): Promise<void> {
  return rpc<void>('delete_checklist', { p_code: code })
}

export function addChecklistItem(code: string, text: string): Promise<void> {
  return rpc<void>('add_checklist_item', { p_code: code, p_text: text, p_author: author() })
}

export function updateChecklistItem(itemId: string, text: string): Promise<void> {
  return rpc<void>('update_checklist_item', { p_item_id: itemId, p_text: text, p_author: author() })
}

export function deleteChecklistItem(itemId: string): Promise<void> {
  return rpc<void>('delete_checklist_item', { p_item_id: itemId })
}

// ---------- Trips ----------

/** Starts a trip from a checklist. Returns the new trip's id. */
export function startTrip(code: string, title: string): Promise<string> {
  return rpc<string>('start_trip', { p_code: code, p_title: title, p_author: author() })
}

export function getTrip(tripId: string): Promise<TripDetail> {
  return rpc<TripDetail>('get_trip', { p_trip_id: tripId })
}

export function renameTrip(tripId: string, title: string): Promise<void> {
  return rpc<void>('rename_trip', { p_trip_id: tripId, p_title: title, p_author: author() })
}

export function deleteTrip(tripId: string): Promise<void> {
  return rpc<void>('delete_trip', { p_trip_id: tripId })
}

export function addTripItem(tripId: string, text: string): Promise<void> {
  return rpc<void>('add_trip_item', { p_trip_id: tripId, p_text: text, p_author: author() })
}

export function updateTripItem(itemId: string, text: string): Promise<void> {
  return rpc<void>('update_trip_item', { p_item_id: itemId, p_text: text, p_author: author() })
}

export function setTripItemDone(itemId: string, isDone: boolean): Promise<void> {
  return rpc<void>('set_trip_item_done', { p_item_id: itemId, p_done: isDone, p_author: author() })
}

export function deleteTripItem(itemId: string): Promise<void> {
  return rpc<void>('delete_trip_item', { p_item_id: itemId })
}

export function resetTrip(tripId: string): Promise<void> {
  return rpc<void>('reset_trip', { p_trip_id: tripId })
}
