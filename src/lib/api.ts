import { supabase } from './supabase'
import type { Checklist, ChecklistItem, Profile, Trip, TripItem } from './types'

function check<T>(res: { data: T | null; error: { message: string } | null }): T {
  if (res.error) throw new Error(res.error.message)
  return res.data as T
}

// ---------- Profiles ----------

export async function listProfiles(): Promise<Profile[]> {
  return check(await supabase.from('profiles').select('*'))
}

// ---------- Templates (checklists) ----------

export async function listChecklists(): Promise<Checklist[]> {
  return check(await supabase.from('checklists').select('*').order('title'))
}

export async function getChecklist(id: string): Promise<Checklist> {
  return check(await supabase.from('checklists').select('*').eq('id', id).single())
}

export async function createChecklist(title: string): Promise<Checklist> {
  return check(await supabase.from('checklists').insert({ title }).select().single())
}

export async function updateChecklistTitle(id: string, title: string): Promise<void> {
  check(await supabase.from('checklists').update({ title }).eq('id', id))
}

export async function deleteChecklist(id: string): Promise<void> {
  check(await supabase.from('checklists').delete().eq('id', id))
}

export async function listChecklistItems(checklistId: string): Promise<ChecklistItem[]> {
  return check(
    await supabase
      .from('checklist_items')
      .select('*')
      .eq('checklist_id', checklistId)
      .order('created_at'),
  )
}

export async function addChecklistItem(checklistId: string, text: string): Promise<void> {
  check(await supabase.from('checklist_items').insert({ checklist_id: checklistId, text }))
}

export async function updateChecklistItemText(id: string, text: string): Promise<void> {
  check(await supabase.from('checklist_items').update({ text }).eq('id', id))
}

export async function deleteChecklistItem(id: string): Promise<void> {
  check(await supabase.from('checklist_items').delete().eq('id', id))
}

// ---------- Trips ----------

export async function listTrips(): Promise<Trip[]> {
  return check(await supabase.from('trips').select('*').order('created_at', { ascending: false }))
}

export async function getTrip(id: string): Promise<Trip> {
  return check(await supabase.from('trips').select('*').eq('id', id).single())
}

/** Start a trip from a template: copies all of its items into a new trip. */
export async function startTrip(checklistId: string, title: string): Promise<string> {
  return check(
    await supabase.rpc('start_trip', { p_checklist_id: checklistId, p_title: title }),
  ) as string
}

export async function updateTripTitle(id: string, title: string): Promise<void> {
  check(await supabase.from('trips').update({ title }).eq('id', id))
}

export async function deleteTrip(id: string): Promise<void> {
  check(await supabase.from('trips').delete().eq('id', id))
}

/** Lightweight check status of all trip items, used to compute progress on the home list. */
export async function listTripItemStatus(): Promise<Pick<TripItem, 'trip_id' | 'is_done'>[]> {
  return check(await supabase.from('trip_items').select('trip_id, is_done'))
}

export async function listTripItems(tripId: string): Promise<TripItem[]> {
  return check(
    await supabase.from('trip_items').select('*').eq('trip_id', tripId).order('created_at'),
  )
}

export async function addTripItem(tripId: string, text: string): Promise<void> {
  check(await supabase.from('trip_items').insert({ trip_id: tripId, text }))
}

export async function updateTripItemText(id: string, text: string): Promise<void> {
  check(await supabase.from('trip_items').update({ text }).eq('id', id))
}

export async function setTripItemDone(id: string, isDone: boolean): Promise<void> {
  check(await supabase.from('trip_items').update({ is_done: isDone }).eq('id', id))
}

export async function deleteTripItem(id: string): Promise<void> {
  check(await supabase.from('trip_items').delete().eq('id', id))
}

/** Clear all checks in one trip so it can be used again. */
export async function resetTripChecks(tripId: string): Promise<void> {
  check(
    await supabase.from('trip_items').update({ is_done: false }).eq('trip_id', tripId).eq('is_done', true),
  )
}
