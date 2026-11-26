import { z } from "zod";

import { wedding, type WeddingEvent } from "@/data/wedding";

const eventIdSchema = z.enum(["mehndi", "nikah", "reception"]);

export const rsvpSchema = z
  .object({
    guestName: z.string().trim().min(2, "Please enter your name.").max(100, "Name must be 100 characters or fewer."),
    email: z.string().trim().email("Please enter a valid email address.").max(255, "Email must be 255 characters or fewer."),
    phone: z
      .string()
      .trim()
      .min(7, "Please enter a valid phone number.")
      .max(24, "Phone number must be 24 characters or fewer.")
      .regex(/^[+()\d .-]+$/, "Use numbers and common phone punctuation only."),
    attendees: z.coerce.number().int().min(1, "At least one guest is required.").max(Number.MAX_SAFE_INTEGER, "Please enter a valid guest count."),
    attendance: z.enum(["attending", "not-attending"], "Please choose an attendance response."),
    events: z.array(eventIdSchema).max(3, "Choose up to three celebrations."),
    message: z.string().trim().max(500, "Your note must be 500 characters or fewer."),
  })
  .superRefine((response, context) => {
    if (response.attendance === "attending" && response.events.length === 0) {
      context.addIssue({ code: "custom", path: ["events"], message: "Choose at least one celebration." });
    }
  });

function calendarTimestamp(value: string) {
  return new Date(value).toISOString().replace(/[-:]/g, "").replace(/\.\d{3}Z$/, "Z");
}

export function calendarUrl(event: WeddingEvent) {
  const query = new URLSearchParams({
    action: "TEMPLATE",
    text: `${event.name} — ${wedding.coupleNames}`,
    dates: `${calendarTimestamp(event.startsAt)}/${calendarTimestamp(event.endsAt)}`,
    details: `${event.name} with ${wedding.coupleNames}. ${wedding.tagline}`,
    location: wedding.venue.address,
    ctz: wedding.timezone,
  });
  return `https://calendar.google.com/calendar/render?${query.toString()}`;
}

export function directionsUrl(destination: string) {
  return `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(destination)}`;
}

function escapeCalendarText(value: string) {
  return value
    .replace(/\\/g, "\\\\")
    .replace(/\r?\n/g, "\\n")
    .replace(/,/g, "\\,")
    .replace(/;/g, "\\;");
}

export function createCalendarInvite(event: WeddingEvent, createdAt = new Date()) {
  const reminderDescription = escapeCalendarText(`Reminder: ${event.name}`);
  const lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Ameen and Fathima//Wedding Invitation//EN",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    "BEGIN:VEVENT",
    `UID:${event.id}-2026@ameen-fathima.local`,
    `DTSTAMP:${calendarTimestamp(createdAt.toISOString())}`,
    `DTSTART:${calendarTimestamp(event.startsAt)}`,
    `DTEND:${calendarTimestamp(event.endsAt)}`,
    `SUMMARY:${escapeCalendarText(`${event.name} — ${wedding.coupleNames}`)}`,
    `DESCRIPTION:${escapeCalendarText(`${event.name} with ${wedding.coupleNames}. ${wedding.tagline}`)}`,
    `LOCATION:${escapeCalendarText(wedding.venue.address)}`,
    "BEGIN:VALARM",
    "TRIGGER:-PT1H",
    "ACTION:DISPLAY",
    `DESCRIPTION:${reminderDescription}`,
    "END:VALARM",
    "END:VEVENT",
    "END:VCALENDAR",
  ];
  return `${lines.join("\r\n")}\r\n`;
}