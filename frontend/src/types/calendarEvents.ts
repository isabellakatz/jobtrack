/**
 * CalendarEvent = what backend sends back
 */
export interface CalendarEvent {
  id: number
  title: string
  event_date: string
  start_time: string | null
  notes: string | null
  created_at: string
  updated_at: string
}

/**
 * CalendarEventCreate = what frontend sents to POST /events
 */
export interface CalendarEventCreate {
  title: string
  event_date: string
  start_time?: string | null
  notes?: string | null
}

/**
 * CalendarEventUpdate = what frontend sends to PATCH /events/:id
 */
export interface CalendarEventUpdate {
  title?: string
  event_date?: string
  start_time?: string | null
  notes?: string | null
}

/**
 * CalendarEventDelete = what frontend sends to DELETE /events/:id
 */
export interface CalendarEventDelete {
  id: number
} 