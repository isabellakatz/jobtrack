import type {
    CalendarEventCreate,
    CalendarEvent,
    CalendarEventUpdate,
} from "../types/calendarEvents"

const API_URL = "http://127.0.0.1:8000"

export async function getEvents(
    accessToken: string
): Promise<CalendarEvent[]> {

    const response = await fetch(
        `${API_URL}/events`,
        {
            headers: {
                "Authorization": `Bearer ${accessToken}`,
            },
        }
    )

    if (!response.ok) {
        throw new Error(
            `Failed to fetch events: ${response.status}`
        )
    }

    return response.json()
}

// React sends a POST request to the backend to create a new calendar event with the specified event data. 
export async function createEvent(
    event: CalendarEventCreate,
    accessToken: string
): Promise<CalendarEvent> {
    const response = await fetch(`${API_URL}/events`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${accessToken}`
        },
        // converts the JavaScript object event  into a JSON string to be sent in the HTTP-request body to the backend.
        body: JSON.stringify(event),
    })

    if (!response.ok) {
        const errorText = await response.text()

        throw new Error(
            `Failed to create event: ${response.status} ${errorText}`
        )
    }

    return response.json()
}

// React sends a PATCH request to the backend to update an existing calendar event with the specified eventId and updates.
export async function updateEvent(
    eventId: number,
    updates: CalendarEventUpdate,
    accessToken: string

): Promise<CalendarEvent> {
    const response = await fetch(`${API_URL}/events/${eventId}`, {
        method: "PATCH",
        headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${accessToken}`
        },
        body: JSON.stringify(updates),
    })

    if (!response.ok) {
        const errorText = await response.text()

        throw new Error(
            `Failed to update event: ${response.status} ${errorText}`
        )
    }

    return response.json()
}

// React sends a DELETE request to the backend to delete an existing calendar event with the specified eventId.
export async function deleteEvent(
    eventId: number,
    accessToken: string
): Promise<void> {
    const response = await fetch(`${API_URL}/events/${eventId}`, {
        method: "DELETE",
        headers: {
            "Authorization": `Bearer ${accessToken}`
        },
    })

    if (!response.ok) {
        throw new Error(
            `Failed to delete event: ${response.status}`
        )
    }
}