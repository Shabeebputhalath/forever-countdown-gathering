import { describe, expect, it } from "vitest";

import { events, wedding } from "@/data/wedding";
import { calendarUrl, createCalendarInvite, directionsUrl, rsvpSchema } from "@/lib/wedding-utils";

function findEvent(id: string) {
  const event = events.find((candidate) => candidate.id === id);
  if (!event) throw new Error(`Missing event: ${id}`);
  return event;
}

const validRsvp = {
  guestName: "Asha Guest",
  email: "asha@example.com",
  phone: "+91 98765 43210",
  attendees: "2",
  attendance: "attending",
  events: ["nikah"],
  message: "Looking forward to celebrating!",
};

describe("wedding invitation details", () => {
  it("uses the requested wedding date", () => {
    expect(wedding.countdownTarget).toBe("2026-12-20T00:00:00+05:30");
  });

  it("keeps all three requested event dates and start times", () => {
    expect(events.map(({ id, startsAt }) => [id, startsAt])).toEqual([
      ["mehndi", "2026-12-18T17:00:00+05:30"],
      ["nikah", "2026-12-20T10:00:00+05:30"],
      ["reception", "2026-12-20T18:30:00+05:30"],
    ]);
  });

  it("creates a Google Calendar link with the correct local event time", () => {
    const calendar = new URL(calendarUrl(findEvent("mehndi")));
    expect(calendar.searchParams.get("dates")).toBe("20261218T113000Z/20261218T123000Z");
    expect(calendar.searchParams.get("ctz")).toBe("Asia/Kolkata");
  });

  it("creates directions for the clearly marked draft venue", () => {
    expect(wedding.venue.verified).toBe(false);
    expect(new URL(directionsUrl(wedding.venue.mapQuery)).searchParams.get("destination")).toBe(
      "The Garden House, Kozhikode, Kerala, India",
    );
  });

  it("creates a one-hour reminder file for an event", () => {
    const invitation = createCalendarInvite(findEvent("nikah"), new Date("2026-11-26T12:00:00Z"));
    expect(invitation).toContain("DTSTART:20261220T043000Z");
    expect(invitation).toContain("TRIGGER:-PT1H");
  });
});

describe("RSVP validation", () => {
  it("accepts a complete RSVP with a valid event selection", () => {
    expect(rsvpSchema.safeParse(validRsvp).success).toBe(true);
  });

  it("requires an event selection when a guest accepts", () => {
    expect(rsvpSchema.safeParse({ ...validRsvp, events: [] }).success).toBe(false);
  });

  it("does not require event selection when a guest declines", () => {
    expect(rsvpSchema.safeParse({ ...validRsvp, attendance: "not-attending", events: [] }).success).toBe(true);
  });

  it("rejects malformed email and phone values", () => {
    expect(rsvpSchema.safeParse({ ...validRsvp, email: "not-an-email" }).success).toBe(false);
    expect(rsvpSchema.safeParse({ ...validRsvp, phone: "12345<script>" }).success).toBe(false);
  });
});