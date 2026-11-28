import { useEffect, useRef, useState, type FormEvent, type ReactNode } from "react";
import { createFileRoute } from "@tanstack/react-router";
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  CalendarDays,
  CalendarPlus,
  Check,
  Clock3,
  Heart,
  MapPin,
  MessageCircle,
  Navigation,
  Share2,
  X,
} from "lucide-react";

import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { events, galleryItems, storyMoments, wedding, type WeddingEventId } from "@/data/wedding";
import {
  calendarUrl,
  createCalendarInvite,
  directionsUrl,
  rsvpSchema,
} from "@/lib/wedding-utils";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Ameen & Fathima | Wedding Invitation" },
      {
        name: "description",
        content:
          "Join Ameen and Fathima for their wedding celebrations on 20 December 2026. Explore the invitation, event details, venue, and RSVP.",
      },
      { property: "og:title", content: "Ameen & Fathima | Wedding Invitation" },
      {
        property: "og:description",
        content: "Two hearts, one beautiful journey. Celebrate with Ameen and Fathima on 20 December 2026.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: WeddingInvitation,
});

type CountdownParts = { days: number; hours: number; minutes: number; seconds: number };

const emptyCountdown: CountdownParts = { days: 0, hours: 0, minutes: 0, seconds: 0 };

function WeddingInvitation() {
  const [timeLeft, setTimeLeft] = useState(emptyCountdown);
  const [countdownReady, setCountdownReady] = useState(false);
  const [galleryIndex, setGalleryIndex] = useState<number | null>(null);
  const [selectedEvents, setSelectedEvents] = useState<WeddingEventId[]>([]);
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});
  const [submitted, setSubmitted] = useState(false);
  const [shareCopied, setShareCopied] = useState(false);
  const closeButtonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const weddingTime = new Date(wedding.countdownTarget).getTime();
    const updateCountdown = () => {
      const difference = Math.max(0, weddingTime - Date.now());
      const totalSeconds = Math.floor(difference / 1000);
      setTimeLeft({
        days: Math.floor(totalSeconds / 86400),
        hours: Math.floor((totalSeconds % 86400) / 3600),
        minutes: Math.floor((totalSeconds % 3600) / 60),
        seconds: totalSeconds % 60,
      });
      setCountdownReady(true);
    };

    updateCountdown();
    const interval = window.setInterval(updateCountdown, 1000);
    return () => window.clearInterval(interval);
  }, []);

  useEffect(() => {
    const revealNodes = document.querySelectorAll<HTMLElement>(".reveal");
    if (!("IntersectionObserver" in window)) {
      revealNodes.forEach((node) => node.classList.add("is-visible"));
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12 },
    );

    revealNodes.forEach((node) => observer.observe(node));
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (galleryIndex === null) return;

    const previousFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeButtonRef.current?.focus();

    const onKeyDown = (keyboardEvent: KeyboardEvent) => {
      if (keyboardEvent.key === "Escape") setGalleryIndex(null);
      if (keyboardEvent.key === "ArrowRight") {
        setGalleryIndex((current) =>
          current === null ? 0 : (current + 1) % galleryItems.length,
        );
      }
      if (keyboardEvent.key === "ArrowLeft") {
        setGalleryIndex((current) =>
          current === null ? 0 : (current - 1 + galleryItems.length) % galleryItems.length,
        );
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKeyDown);
      previousFocus?.focus();
    };
  }, [galleryIndex]);

  const handleRsvp = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const validation = rsvpSchema.safeParse({
      guestName: String(formData.get("guestName") ?? ""),
      email: String(formData.get("email") ?? ""),
      phone: String(formData.get("phone") ?? ""),
      attendees: formData.get("attendees"),
      attendance: String(formData.get("attendance") ?? ""),
      events: selectedEvents,
      message: String(formData.get("message") ?? ""),
    });

    if (!validation.success) {
      const nextErrors: Record<string, string> = {};
      validation.error.issues.forEach((issue) => {
        const field = issue.path[0];
        if (typeof field === "string" && !nextErrors[field]) nextErrors[field] = issue.message;
      });
      setFormErrors(nextErrors);
      return;
    }

    setFormErrors({});
    setSubmitted(true);
  };

  const handleReminder = (event: (typeof events)[number]) => {
    const calendarFile = new Blob([createCalendarInvite(event)], {
      type: "text/calendar;charset=utf-8",
    });
    const fileUrl = URL.createObjectURL(calendarFile);
    const downloadLink = document.createElement("a");
    downloadLink.href = fileUrl;
    downloadLink.download = `${event.id}-ameen-fathima.ics`;
    downloadLink.click();
    window.setTimeout(() => URL.revokeObjectURL(fileUrl), 1000);
  };

  const handleShare = async () => {
    const pageUrl = window.location.href;
    if (navigator.share) {
      try {
        await navigator.share({
          title: `${wedding.coupleNames} — Wedding Invitation`,
          text: wedding.tagline,
          url: pageUrl,
        });
      } catch {
        return;
      }
      return;
    }

    try {
      await navigator.clipboard.writeText(pageUrl);
      setShareCopied(true);
      window.setTimeout(() => setShareCopied(false), 2200);
    } catch {
      setShareCopied(false);
    }
  };

  const handleWhatsAppShare = () => {
    const inviteText = `${wedding.tagline} Join ${wedding.coupleNames} on ${wedding.dateLabel}: ${window.location.href}`;
    window.open(`https://wa.me/?text=${encodeURIComponent(inviteText)}`, "_blank", "noopener,noreferrer");
  };

  const toggleEvent = (eventId: WeddingEventId, checked: boolean | "indeterminate") => {
    setSelectedEvents((current) => {
      if (checked === true) return current.includes(eventId) ? current : [...current, eventId];
      return current.filter((selectedId) => selectedId !== eventId);
    });
    if (formErrors["events"]) setFormErrors((current) => ({ ...current, events: "" }));
  };

  const activeGalleryItem = galleryIndex === null ? null : galleryItems[galleryIndex];

  return (
    <main className="wedding-page">
      <section className="hero-section" id="top" aria-labelledby="hero-title">
        <img className="hero-image" src="/images/wedding-hero.jpg" alt="Ameen and Fathima together in a garden at golden hour" />
        <div className="hero-scrim" />

        <header className="wedding-header">
          <a className="brand-mark" href="#top" aria-label="Ameen and Fathima, back to top">
            A <span>&</span> F
          </a>
          <nav className="site-nav" aria-label="Invitation sections">
            <a href="#story">Our story</a>
            <a href="#events">Celebrations</a>
            <a href="#venue">Venue</a>
            <a href="#gallery">Gallery</a>
          </nav>
          <Button asChild variant="secondary" className="header-rsvp">
            <a href="#rsvp">RSVP <ArrowUpRight aria-hidden="true" /></a>
          </Button>
        </header>

        <div className="hero-content content-wrap">
          <div className="hero-copy">
            <p className="hero-eyebrow"><span /> Save the date</p>
            <h1 id="hero-title" className="hero-title">
              {wedding.groomName}<span className="hero-ampersand"> &amp; </span>{wedding.brideName}
            </h1>
            <p className="hero-tagline">{wedding.tagline}</p>
            <p className="hero-date"><CalendarDays aria-hidden="true" /> {wedding.dateLabel}</p>
            <div className="hero-countdown" aria-label="Countdown to the wedding day">
              <Countdown values={timeLeft} variant="hero" ready={countdownReady} />
            </div>
            <Button asChild variant="secondary" className="hero-button">
              <a href="#story">Explore invitation <ArrowDown aria-hidden="true" /></a>
            </Button>
          </div>
          <p className="hero-index">A day to remember <span>·</span> Kozhikode, India</p>
        </div>
        <a className="hero-scroll-cue" href="#story" aria-label="Scroll to our story">
          <span>Scroll to explore</span><ArrowDown aria-hidden="true" />
        </a>
      </section>

      <section className="story-section section-space" id="story" aria-labelledby="story-title">
        <div className="content-wrap story-layout">
          <Reveal className="story-photography">
            <figure className="story-photo story-photo-primary">
              <img src="/images/couple-portrait.jpg" alt="Ameen and Fathima sharing a quiet moment" loading="lazy" />
              <figcaption>Fathima &amp; Ameen</figcaption>
            </figure>
            <figure className="story-photo story-photo-detail">
              <img src="/images/wedding-details.jpg" alt="Ivory flowers and a soft champagne ribbon" loading="lazy" />
            </figure>
            <span className="story-photo-note">A new chapter, together</span>
          </Reveal>

          <Reveal className="story-copy">
            <p className="section-kicker">01 <span>—</span> A story still unfolding</p>
            <h2 id="story-title" className="section-title">A little more <em>beautiful</em> together.</h2>
            <p className="story-intro">Some of life’s loveliest moments begin quietly: a shared smile, a promise, and the feeling that the future might be brighter together.</p>
            <p className="story-invite">On 20 December, we hope to begin our next chapter surrounded by family and friends. It would mean so much to have you there.</p>
            <div className="story-timeline">
              {storyMoments.map((moment, index) => (
                <div className="timeline-item" key={moment.title}>
                  <span className="timeline-marker">0{index + 1}</span>
                  <div>
                    <p className="timeline-date">{moment.date}</p>
                    <h3>{moment.title}</h3>
                    <p>{moment.description}</p>
                  </div>
                </div>
              ))}
            </div>
          </Reveal>
        </div>
      </section>

      <section className="events-section section-space" id="events" aria-labelledby="events-title">
        <div className="content-wrap">
          <Reveal className="section-heading events-heading">
            <p className="section-kicker">02 <span>—</span> Join us</p>
            <h2 id="events-title" className="section-title">Three moments. <em>One celebration.</em></h2>
            <p className="section-lede">We would love to share every part of this joyful weekend with you.</p>
          </Reveal>

          <div className="event-list">
            {events.map((event, index) => (
              <Reveal className={`event-row event-row-${index + 1}`} key={event.id}>
                <div className="event-photo">
                  <img src={event.image} alt={event.imageAlt} loading="lazy" />
                  <span className="event-photo-index">0{index + 1}</span>
                </div>
                <div className="event-details">
                  <p className="event-date">{event.dateLabel}</p>
                  <h3>{event.name}</h3>
                  <p className="event-time"><Clock3 aria-hidden="true" /> {event.timeLabel}</p>
                  <p className="event-venue"><MapPin aria-hidden="true" /> {wedding.venue.name} <span className="unverified-inline">Draft venue</span></p>
                  <div className="event-actions">
                    <Button asChild variant="default" className="event-action-button">
                      <a href={calendarUrl(event)} target="_blank" rel="noreferrer">
                        <CalendarPlus aria-hidden="true" /> Add to Calendar
                      </a>
                    </Button>
                    <Button asChild variant="outline" className="event-action-button">
                      <a href={directionsUrl(wedding.venue.mapQuery)} target="_blank" rel="noreferrer">
                        <Navigation aria-hidden="true" /> Directions
                      </a>
                    </Button>
                    <Button type="button" variant="ghost" className="event-action-button reminder-button" onClick={() => handleReminder(event)}>
                      <CalendarDays aria-hidden="true" /> Set Reminder
                    </Button>
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="countdown-section" aria-labelledby="countdown-title">
        <div className="content-wrap countdown-layout">
          <Reveal className="countdown-copy">
            <p className="section-kicker section-kicker-light">03 <span>—</span> The day is near</p>
            <h2 id="countdown-title" className="section-title">Counting down to <em>forever.</em></h2>
            <p>{wedding.dateLabel}<br />Kozhikode, Kerala</p>
          </Reveal>
          <Reveal className="countdown-display">
            <Countdown values={timeLeft} variant="large" ready={countdownReady} />
          </Reveal>
        </div>
      </section>

      <section className="venue-section section-space" id="venue" aria-labelledby="venue-title">
        <div className="content-wrap">
          <Reveal className="section-heading venue-heading">
            <p className="section-kicker">04 <span>—</span> Find your way</p>
            <h2 id="venue-title" className="section-title">A place to <em>gather.</em></h2>
          </Reveal>
          <div className="venue-layout">
            <Reveal className="venue-photo">
              <img src="/images/reception.jpg" alt="An intimate garden reception table at dusk" loading="lazy" />
              <span className="venue-photo-caption">The evening, together</span>
            </Reveal>
            <Reveal className="venue-information">
              <div className="venue-copy">
                <p className="venue-overline"><MapPin aria-hidden="true" /> The celebration</p>
                <h3>{wedding.venue.name}</h3>
                <p className="venue-address">{wedding.venue.address}</p>
                <p className="venue-disclaimer">Unverified draft destination — please confirm the venue before travelling.</p>
                <Button asChild variant="default" className="venue-directions">
                  <a href={directionsUrl(wedding.venue.mapQuery)} target="_blank" rel="noreferrer">
                    Get directions <ArrowUpRight aria-hidden="true" />
                  </a>
                </Button>
              </div>
              <div className="map-frame">
                <iframe
                  title={`Map search for ${wedding.venue.name}, an unverified draft destination`}
                  src={`https://www.google.com/maps?q=${encodeURIComponent(wedding.venue.mapQuery)}&output=embed`}
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                  allowFullScreen
                />
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      <section className="rsvp-section section-space" id="rsvp" aria-labelledby="rsvp-title">
        <div className="content-wrap rsvp-layout">
          <Reveal className="rsvp-intro">
            <p className="section-kicker">05 <span>—</span> We saved you a place</p>
            <h2 id="rsvp-title" className="section-title">Will you <em>join us?</em></h2>
            <p>We would be delighted to celebrate with you. Let us know which moments you can share.</p>
            <div className="rsvp-date-note"><CalendarDays aria-hidden="true" /><span>{wedding.dateLabel}<small>We look forward to seeing you.</small></span></div>
          </Reveal>

          <Reveal className="rsvp-form-wrap">
            {submitted ? (
              <div className="rsvp-success" role="status" aria-live="polite">
                <span className="success-mark"><Check aria-hidden="true" /></span>
                <p className="section-kicker">Thank you</p>
                <h3>Your reply means so much.</h3>
                <p>This invitation preview keeps your RSVP only for this visit; nothing has been sent or stored.</p>
                <Button type="button" variant="outline" onClick={() => setSubmitted(false)}>Edit your reply</Button>
              </div>
            ) : (
              <form className="rsvp-form" onSubmit={handleRsvp} noValidate>
                <div className="form-grid">
                  <div className="form-field">
                    <Label htmlFor="guestName">Your name</Label>
                    <Input id="guestName" name="guestName" autoComplete="name" maxLength={100} aria-invalid={Boolean(formErrors["guestName"])} aria-describedby={formErrors["guestName"] ? "guestName-error" : undefined} />
                    {formErrors["guestName"] ? <p className="field-error" id="guestName-error">{formErrors["guestName"]}</p> : null}
                  </div>
                  <div className="form-field">
                    <Label htmlFor="email">Email address</Label>
                    <Input id="email" name="email" type="email" autoComplete="email" maxLength={255} aria-invalid={Boolean(formErrors["email"])} aria-describedby={formErrors["email"] ? "email-error" : undefined} />
                    {formErrors["email"] ? <p className="field-error" id="email-error">{formErrors["email"]}</p> : null}
                  </div>
                  <div className="form-field">
                    <Label htmlFor="phone">Phone number</Label>
                    <Input id="phone" name="phone" type="tel" autoComplete="tel" maxLength={24} aria-invalid={Boolean(formErrors["phone"])} aria-describedby={formErrors["phone"] ? "phone-error" : undefined} />
                    {formErrors["phone"] ? <p className="field-error" id="phone-error">{formErrors["phone"]}</p> : null}
                  </div>
                  <div className="form-field">
                    <Label htmlFor="attendees">Number of guests</Label>
                    <Input id="attendees" name="attendees" type="number" min={1} step={1} defaultValue={1} aria-invalid={Boolean(formErrors["attendees"])} aria-describedby={formErrors["attendees"] ? "attendees-error" : undefined} />
                    {formErrors["attendees"] ? <p className="field-error" id="attendees-error">{formErrors["attendees"]}</p> : null}
                  </div>
                </div>

                <fieldset className="form-fieldset">
                  <legend>Will you be joining us?</legend>
                  <div className="attendance-options">
                    <label className="attendance-option">
                      <input type="radio" name="attendance" value="attending" />
                      <span>Joyfully accepts</span>
                    </label>
                    <label className="attendance-option">
                      <input type="radio" name="attendance" value="not-attending" />
                      <span>Regretfully declines</span>
                    </label>
                  </div>
                  {formErrors["attendance"] ? <p className="field-error">{formErrors["attendance"]}</p> : null}
                </fieldset>

                <fieldset className="form-fieldset">
                  <legend>Which celebrations will you attend?</legend>
                  <div className="event-checkboxes">
                    {events.map((event) => (
                      <label className="event-checkbox-option" key={event.id}>
                        <Checkbox
                          checked={selectedEvents.includes(event.id)}
                          onCheckedChange={(checked) => toggleEvent(event.id, checked)}
                          aria-label={event.name}
                          aria-invalid={Boolean(formErrors["events"])}
                          aria-describedby={formErrors["events"] ? "events-error" : undefined}
                        />
                        <span>{event.name}<small>{event.dateLabel}</small></span>
                      </label>
                    ))}
                  </div>
                  {formErrors["events"] ? <p className="field-error" id="events-error">{formErrors["events"]}</p> : null}
                </fieldset>

                <div className="form-field">
                  <Label htmlFor="message">A note for the couple <span className="optional-label">Optional</span></Label>
                  <Textarea id="message" name="message" maxLength={500} rows={3} placeholder="Share a wish, a memory, or a little note…" aria-invalid={Boolean(formErrors["message"])} aria-describedby={formErrors["message"] ? "message-error" : undefined} />
                  {formErrors["message"] ? <p className="field-error" id="message-error">{formErrors["message"]}</p> : null}
                </div>

                <Button type="submit" variant="default" className="submit-rsvp">Send your reply <ArrowUpRight aria-hidden="true" /></Button>
                <p className="form-privacy-note">This preview does not transmit or store your RSVP.</p>
              </form>
            )}
          </Reveal>
        </div>
      </section>

      <section className="gallery-section section-space" id="gallery" aria-labelledby="gallery-title">
        <div className="content-wrap">
          <Reveal className="section-heading gallery-heading">
            <p className="section-kicker">06 <span>—</span> Little things, lovely days</p>
            <h2 id="gallery-title" className="section-title">A few <em>frames of feeling.</em></h2>
          </Reveal>
          <div className="gallery-grid">
            {galleryItems.map((item, index) => (
              <Button
                type="button"
                variant="ghost"
                className={`gallery-item gallery-item--${item.layout}`}
                key={item.src}
                onClick={() => setGalleryIndex(index)}
                aria-label={`Open photo: ${item.caption}`}
              >
                <img src={item.src} alt={item.alt} loading="lazy" />
                <span className="gallery-caption">{item.caption}</span>
              </Button>
            ))}
          </div>
        </div>
      </section>

      <section className="faq-section section-space" id="faq" aria-labelledby="faq-title">
        <div className="content-wrap faq-layout">
          <Reveal className="faq-intro">
            <p className="section-kicker">07 <span>—</span> A few details</p>
            <h2 id="faq-title" className="section-title">Good to <em>know.</em></h2>
            <p>Everything you may need for the day, gathered in one place.</p>
          </Reveal>
          <Reveal className="faq-list">
            <Accordion type="single" collapsible>
              {wedding.faqs.map((faq) => (
                <AccordionItem value={faq.id} key={faq.id} className="faq-item">
                  <AccordionTrigger className="faq-trigger">{faq.question}</AccordionTrigger>
                  <AccordionContent className="faq-answer">{faq.answer}</AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </Reveal>
        </div>
      </section>

      <footer className="wedding-footer">
        <div className="content-wrap footer-main">
          <div className="footer-names">
            <p className="footer-kicker">With love,</p>
            <p className="footer-couple">{wedding.coupleNames}</p>
            <p className="footer-date">{wedding.dateLabel} <span>·</span> Kozhikode</p>
          </div>
          <div className="footer-actions">
            <Button type="button" variant="outline" className="footer-share" onClick={handleShare}>
              {shareCopied ? <Check aria-hidden="true" /> : <Share2 aria-hidden="true" />}
              {shareCopied ? "Link copied" : "Share invitation"}
            </Button>
            <Button type="button" variant="outline" className="footer-share" onClick={handleWhatsAppShare}>
              <MessageCircle aria-hidden="true" /> Share on WhatsApp
            </Button>
          </div>
        </div>
        <div className="content-wrap footer-bottom">
          <p>Made for a day filled with love <Heart aria-hidden="true" /></p>
          <a href="#top">Back to top <ArrowUpRight aria-hidden="true" /></a>
        </div>
      </footer>

      {galleryIndex !== null && activeGalleryItem ? (
        <div className="lightbox-backdrop" role="presentation" onClick={() => setGalleryIndex(null)}>
          <div className="lightbox-dialog" role="dialog" aria-modal="true" aria-labelledby="lightbox-title" aria-describedby="lightbox-caption" onClick={(clickEvent) => clickEvent.stopPropagation()}>
            <h2 id="lightbox-title" className="visually-hidden">Wedding photo viewer</h2>
            <Button ref={closeButtonRef} type="button" variant="ghost" size="icon" className="lightbox-close" onClick={() => setGalleryIndex(null)} aria-label="Close photo viewer">
              <X aria-hidden="true" />
            </Button>
            <Button type="button" variant="ghost" size="icon" className="lightbox-arrow lightbox-arrow-left" onClick={() => setGalleryIndex((galleryIndex - 1 + galleryItems.length) % galleryItems.length)} aria-label="Previous photo">
              <ArrowLeft aria-hidden="true" />
            </Button>
            <img className="lightbox-image" src={activeGalleryItem.src} alt={activeGalleryItem.alt} />
            <div className="lightbox-caption-row">
              <p id="lightbox-caption">{activeGalleryItem.caption}</p>
              <span>{String(galleryIndex + 1).padStart(2, "0")} / {String(galleryItems.length).padStart(2, "0")}</span>
            </div>
            <Button type="button" variant="ghost" size="icon" className="lightbox-arrow lightbox-arrow-right" onClick={() => setGalleryIndex((galleryIndex + 1) % galleryItems.length)} aria-label="Next photo">
              <ArrowRight aria-hidden="true" />
            </Button>
          </div>
        </div>
      ) : null}
    </main>
  );
}

function Countdown({ values, variant, ready }: { values: CountdownParts; variant: "hero" | "large"; ready: boolean }) {
  const units: Array<[keyof CountdownParts, string]> = [
    ["days", "Days"],
    ["hours", "Hours"],
    ["minutes", "Minutes"],
    ["seconds", "Seconds"],
  ];

  return (
    <div className={`countdown-grid countdown-grid-${variant}`}>
      {units.map(([unit, label]) => (
        <div className="countdown-unit" key={unit}>
          <span className="countdown-number" aria-live={unit === "seconds" ? "off" : undefined}>{ready ? String(values[unit]).padStart(2, "0") : "—"}</span>
          <span className="countdown-label">{label}</span>
        </div>
      ))}
    </div>
  );
}

function Reveal({ children, className }: { children: ReactNode; className: string }) {
  return <div className={`reveal ${className}`}>{children}</div>;
}