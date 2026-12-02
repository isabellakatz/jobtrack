import { useState, useEffect } from "react"
import FullCalendar from "@fullcalendar/react"
import dayGridPlugin from "@fullcalendar/react/daygrid"

import "@fullcalendar/react/skeleton.css"

import type {
    CalendarEvent,
    CalendarEventCreate
} from "../types/calendarEvents"

import {
    createEvent,
    getEvents,
    updateEvent,
    deleteEvent
} from "../services/calendarEventApi"

interface CalendarProps {
    accessToken: string
}

function Calendar({ accessToken }: CalendarProps) {

    // Stores th calender events displayed in FullCalendar. 
    // The events are fetched from the backend using the getEvents function and stored in the events state variable.
    const [events, setEvents] = useState<CalendarEvent[]>([])

    // Stores a confirmation message after a successful operation.
    const [successMessage, setSuccessMessage] = useState<string | null>(null)

    // The useEffect hook is used to automatically clear the success message after 3 seconds.
    useEffect(() => {
        if (!successMessage) return

        const timeoutId = window.setTimeout(() => {
            setSuccessMessage(null)
        }, 3000)

        return () => window.clearTimeout(timeoutId)
    }, [successMessage])

    // The useEffect hook is used to fetch the events from the backend when the component mounts or when the accessToken changes.
    useEffect(() => {
        let cancelled = false

        async function loadEvents() {
            try {
                const savedEvents = await getEvents(accessToken)
                if (!cancelled) {
                    setEvents(savedEvents)
                }
            } catch (error) {
                if (!cancelled) {
                    console.error("Failed to load events:", error)
                    window.alert(
                        "Could not load calendar events. Please try again."
                    )
                }
            }
        }

        loadEvents()

        return () => {
            cancelled = true
        }
    }, [accessToken])


    //false -> modal is closed, true -> modal is open
    // The isEventModalOpen state variable is used to control the visibility of the event modal, which allows users to add or edit events.
    const [isEventModalOpen, setIsEventModalOpen] = useState(false)

    // ID of the event currently being edited.
    // null means the user is creating a new event.
    const [selectedEventId, setSelectedEventId] = useState<number | null>(null)


    // Resets the form fields to their initial empty state.
    function resetEventForm() {
        setEventTitle("")
        setEventDate("")
        setEventTime("")
        setEventNotes("")
    }

    // Opens the form for creating a new calendar event.
    function handleAddEvent() {
        setSuccessMessage(null)
        setSelectedEventId(null)
        resetEventForm()
        setIsEventModalOpen(true)
    }

    // Opens the form with the selected event's existing data.
    function handleOpenEvent(eventId: number) {
        setSuccessMessage(null)
        const selectedEvent = events.find(
            (event) => event.id === eventId
        )

        if (!selectedEvent) return

        setSelectedEventId(selectedEvent.id)
        setEventTitle(selectedEvent.title)
        setEventDate(selectedEvent.event_date)
        setEventTime(
            selectedEvent.start_time?.slice(0, 5) ?? ""
        )
        setEventNotes(selectedEvent.notes ?? "")

        setIsEventModalOpen(true)
    }

    // Closes the event modal and resets the form fields.
    function handleCloseEventModal() {
        setIsEventModalOpen(false)
        setSelectedEventId(null)
        resetEventForm()
    }

    // Closes the event modal without saving changes and clears any previous success notification.
    function handleCancelEventModal() {
        // Clear any previous success notification.
        setSuccessMessage(null)

        // Close the modal without saving changes.
        handleCloseEventModal()
    }

    const [eventTitle, setEventTitle] = useState("")
    const [eventDate, setEventDate] = useState("")
    const [eventTime, setEventTime] = useState("")
    const [eventNotes, setEventNotes] = useState("")

    // Handles the form submission for creating or updating a calendar event.
    // It checks if the user is creating a new event or updating an existing one, 
    // sends the appropriate request to the backend, 
    // and updates the events state accordingly.
    async function handleSave(
        event: React.SyntheticEvent<HTMLFormElement>
    ) {
        event.preventDefault()

        const eventData: CalendarEventCreate = {
            title: eventTitle,
            event_date: eventDate,
            start_time: eventTime || null,
            notes: eventNotes || null
        }

        try {
            if (selectedEventId === null) {
                // Create a new event in the database.
                const savedEvent = await createEvent(
                    eventData,
                    accessToken
                )

                setEvents((currentEvents) => [
                    ...currentEvents,
                    savedEvent
                ])

                // Show confirmation after successful creation.
                setSuccessMessage("Event saved successfully!")

            } else {
                // Update the selected event in the database.
                const updatedEvent = await updateEvent(
                    selectedEventId,
                    eventData,
                    accessToken
                )

                // Replace the old event with the updated version.
                setEvents((currentEvents) =>
                    currentEvents.map((event) =>
                        event.id === updatedEvent.id
                            ? updatedEvent
                            : event
                    )
                )

                // Show confirmation after successful update.
                setSuccessMessage("Event updated successfully!")
            }

            // Close the modal and reset the form.
            handleCloseEventModal()

        } catch (error) {
            console.error("Failed to save calendar event:", error)
            window.alert(
                "Could not save the event. Please try again."
            )
        }
    }

    /** Converts an API calendar event to FullCalendar's format, including its string ID and combined date/time. */
    function toFullCalendarEvent(event: CalendarEvent) {
        return {
            id: String(event.id),
            title: event.title,
            start: event.start_time
                ? `${event.event_date}T${event.start_time}`
                : event.event_date
        }
    }

    // Handles the deletion of a calendar event. It confirms the user's intention to delete, 
    // calls the deleteEvent function to send a DELETE request to the backend, 
    // and updates the events state to remove the deleted event from the UI.
    async function handleDeleteEvent() {
        if (selectedEventId === null) return

        const confirmed = window.confirm(
            "Are you sure you want to delete this event?"
        )

        if (!confirmed) return

        try {
            await deleteEvent(selectedEventId, accessToken)

            // Remove the deleted event from React state.
            setEvents((currentEvents) =>
                currentEvents.filter(
                    (event) => event.id !== selectedEventId
                )
            )
            handleCloseEventModal()
            setSuccessMessage("Event deleted successfully!")

        } catch (error) {
            console.error(
                "Failed to delete calendar event:",
                error
            )
            window.alert(
                "Could not delete the event. Please try again."
            )
        }
    }


    return (
        <section className="calendar-view">
            <h2>Calendar</h2>

            {successMessage && (
                <div className="calendar-success-message" role="status">
                    <span>✓ {successMessage}</span>

                    <button
                        type="button"
                        onClick={() => setSuccessMessage(null)}
                        aria-label="Close notification"
                    >
                        ×
                    </button>
                </div>
            )}

            <FullCalendar
                plugins={[dayGridPlugin]}
                initialView="dayGridMonth"
                events={events.map(toFullCalendarEvent)}
                toolbarClass="calendar-toolbar"
                toolbarTitleClass="calendar-toolbar-title"
                buttonGroupClass="calendar-button-group"
                buttonClass="calendar-button"

                // Built-in FullCalendar props for customizing the calendar's appearance and behavior.
                dayCellClass="calendar-day-cell"
                dayHeaderClass="calendar-day-header"
                eventClass="calendar-saved-event"
                eventDisplay="block"
                dayMaxEvents={3}
                eventTimeFormat={{
                    hour: "2-digit",
                    minute: "2-digit",
                    hour12: false
                }}

                // Custom rendering of calendar events to include time and title in a styled div.
                eventContent={(info) => (
                    <div className="calendar-event-content">
                        {info.timeText && (
                            <strong>{info.timeText} </strong>
                        )}
                        <span>{info.event.title}</span>
                    </div>
                )}

                // When a user clicks on an event, the handleOpenEvent function is called with the event's ID to open the modal for editing.
                eventClick={(info) =>
                    handleOpenEvent(Number(info.event.id))
                }

                buttons={{
                    openEventModal: {
                        text: "Add event",
                        click: handleAddEvent,
                        className: "calendar-button-add-event",
                        isPrimary: true
                    }
                }}

                headerToolbar={{
                    start: "prev,next today",
                    center: "title",
                    end: "openEventModal"
                }}

                titleFormat={{
                    year: "numeric",
                    month: "long"
                }}
            />

            {isEventModalOpen && (
                <div className="modal-overlay">
                    <div className="event-modal">
                        <h3>
                            {selectedEventId === null
                                ? "Add event"
                                : "Edit event"}
                        </h3>

                        <form
                            className="event-form"
                            onSubmit={handleSave}
                        >
                            <div className="event-form-field">
                                <label htmlFor="event-title">
                                    Title
                                </label>
                                <input
                                    id="event-title"
                                    type="text"
                                    required
                                    value={eventTitle}
                                    onChange={(event) => setEventTitle(event.target.value)}
                                />
                            </div>
                            <div className="event-form-field">
                                <label htmlFor="event-date">
                                    Date
                                </label>
                                <input
                                    id="event-date"
                                    type="date"
                                    required
                                    value={eventDate}
                                    onChange={(event) => setEventDate(event.target.value)}
                                />
                            </div>
                            <div className="event-form-field">
                                <label htmlFor="event-time">
                                    Time
                                </label>
                                <input
                                    id="event-time"
                                    type="time"
                                    value={eventTime}
                                    onChange={(event) => setEventTime(event.target.value)}
                                />
                            </div>
                            <div className="event-form-field">
                                <label htmlFor="event-notes">
                                    Notes
                                </label>
                                <textarea
                                    id="event-notes"
                                    value={eventNotes}
                                    onChange={(event) => setEventNotes(event.target.value)}
                                />
                            </div>
                            <div className="event-form-actions">
                                <button
                                    type="button"
                                    onClick={handleCancelEventModal}
                                >
                                    Cancel
                                </button>

                                {selectedEventId !== null && (
                                    <button
                                        type="button"
                                        className="delete-button"
                                        onClick={handleDeleteEvent}
                                    >
                                        Delete
                                    </button>
                                )}

                                <button type="submit">
                                    {selectedEventId === null
                                        ? "Save event"
                                        : "Save changes"}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </section>
    )
}


export default Calendar