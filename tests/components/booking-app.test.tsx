import { describe, expect, test, vi } from "vitest";
import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { BookingApp, type BookingAppProps } from "@/components/book/BookingApp";
import { expandSessions } from "@/lib/schedule/expand";
import { sampleData } from "@/lib/data/sample";

// Wed 2026-11-25 at 12:30 in Denver
const now = new Date("2026-11-25T19:30:00Z");
const today = "2026-11-25";
const sessions = expandSessions(sampleData, today, 14, now);
const spots = Object.fromEntries(sessions.map((s) => [s.id, 12]));

function setup(over: Partial<BookingAppProps> = {}) {
  const onBook = vi.fn(async () => ({ ok: true as const, session: { id: "", date: "", time: "", className: "", teacher: "" } }));
  const props: BookingAppProps = {
    sessions,
    spots,
    today,
    initial: {},
    onBook,
    classTypes: { ...sampleData.classTypes, aerial: { id: "aerial", name: "Aerial Flow", minutes: 60, level: 3, levelLabel: "Moderate", blurb: "" } },
    teachers: { ...sampleData.teachers, sara: { id: "sara", name: "Sara Lake", role: "", bio: "", initial: "S", tone: "sage" } },
    ...over,
  };
  render(<BookingApp {...props} />);
  return { onBook };
}

const dayButtons = () => within(screen.getByRole("group", { name: "Choose a day" })).getAllByRole("button");
const rows = () => within(screen.getByTestId("class-list")).getAllByRole("button");

describe("BookingApp without parameters", () => {
  test("weeks start on Monday; past days this week are disabled; today is selected", () => {
    setup();
    const days = dayButtons();
    expect(days).toHaveLength(7);
    expect(days[0]).toHaveTextContent("Mon");
    expect(days[0]).toHaveTextContent("23");
    expect(days[0]).toBeDisabled();
    expect(days[1]).toBeDisabled();
    expect(days[2]).toHaveTextContent("25");
    expect(days[2]).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByTestId("week-label")).toHaveTextContent("This week");
    expect(screen.getByRole("button", { name: "Previous week" })).toBeDisabled();
  });

  test("Next week can be pressed until all 14 bookable days have been shown", async () => {
    setup();
    const next = screen.getByRole("button", { name: "Next week" });
    await userEvent.click(next);
    expect(screen.getByTestId("week-label")).toHaveTextContent("Next week");
    expect(dayButtons()[0]).toHaveTextContent("30");
    expect(dayButtons().every((d) => !(d as HTMLButtonElement).disabled)).toBe(true);
    await userEvent.click(next);
    expect(screen.getByTestId("week-label")).toHaveTextContent("In 2 weeks");
    // the 14-day window ends Tue Dec 8
    expect(dayButtons()[0]).toHaveTextContent("7");
    expect(dayButtons()[1]).toBeEnabled();
    expect(dayButtons()[2]).toBeDisabled();
    expect(next).toBeDisabled();
    await userEvent.click(screen.getByRole("button", { name: "Previous week" }));
    expect(screen.getByTestId("week-label")).toHaveTextContent("Next week");
  });

  test("switching weeks keeps the class list on a bookable day", async () => {
    setup();
    await userEvent.click(screen.getByRole("button", { name: "Next week" }));
    await userEvent.click(dayButtons()[3]); // Thu Dec 3
    expect(screen.getByText(/Thursday, December 3/)).toBeInTheDocument();
  });

  test("dates carry no class-count dots and classes carry no intensity dots", () => {
    setup();
    expect(document.querySelectorAll(".dots, .dot, .pips, .pip")).toHaveLength(0);
    expect(rows()[2]).toHaveTextContent("60 min · Challenging");
  });

  test("numbered steps guide the visitor and the next step says what to do", () => {
    setup();
    expect(screen.getByRole("heading", { name: /1\s*Choose a day/ })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: /2\s*Choose a class/ })).toBeInTheDocument();
    expect(screen.getByText("Tap a class to reserve your spot.")).toBeInTheDocument();
    const panel = document.getElementById("booking-panel")!;
    expect(within(panel).getByText((_, el) => el?.tagName === "SPAN" && /^3\s*Your details$/.test(el.textContent ?? ""))).toBeInTheDocument();
  });

  test("full classes are disabled and say Full", () => {
    const id = sessions.find((s) => s.date === today && !s.started)!.id;
    setup({ spots: { ...spots, [id]: 0 } });
    const full = rows().find((r) => r.textContent?.includes("Full"))!;
    expect(full).toBeDisabled();
  });

  test("started classes are disabled", () => {
    setup();
    // 06:30 and 12:00 have started at 12:30
    expect(rows()[0]).toBeDisabled();
    expect(rows()[1]).toBeDisabled();
    expect(rows()[2]).toBeEnabled();
  });

  test("when live availability can't be read, classes stay bookable and a notice explains it", () => {
    setup({ spots: null });
    expect(screen.getByText(/Live availability is unavailable right now/)).toBeInTheDocument();
    expect(rows()[2]).toBeEnabled();
    expect(screen.queryByText(/spots left/)).toBeNull();
  });

  test("submit stays disabled until name and a valid email are filled", async () => {
    const { onBook } = setup();
    await userEvent.click(rows()[2]);
    const submit = screen.getByRole("button", { name: /Reserve my spot/ });
    expect(submit).toBeDisabled();
    await userEvent.type(screen.getByLabelText("Name"), "Priya S.");
    await userEvent.type(screen.getByLabelText("Email"), "priya@x");
    await waitFor(() => expect(submit).toBeDisabled());
    await userEvent.type(screen.getByLabelText("Email"), ".com");
    await waitFor(() => expect(submit).toBeEnabled());
    await userEvent.click(submit);
    await screen.findByText("See you on the mat, Priya.");
    expect(onBook).toHaveBeenCalledWith({ classId: "power-2026-11-25-1730", name: "Priya S.", email: "priya@x.com", company: "" });
  });

  test("copies the class link without printing the url", async () => {
    const writeText = vi.fn(async () => {});
    Object.defineProperty(navigator, "clipboard", { value: { writeText }, configurable: true });
    setup();
    await userEvent.click(rows()[2]);
    const url = `${window.location.origin}/book?class=power-2026-11-25-1730`;
    expect(screen.queryByText(url)).toBeNull();
    await userEvent.click(screen.getByRole("button", { name: /Copy link to this class/ }));
    expect(writeText).toHaveBeenCalledWith(url);
    expect(screen.getByRole("button", { name: /Link copied/ })).toBeInTheDocument();
  });

  test("shows the server's reason when booking fails", async () => {
    const onBook = vi.fn(async () => ({ ok: false as const, reason: "duplicate" as const }));
    setup({ onBook });
    await userEvent.click(rows()[2]);
    await userEvent.type(screen.getByLabelText("Name"), "Priya");
    await userEvent.type(screen.getByLabelText("Email"), "priya@x.com");
    await userEvent.click(screen.getByRole("button", { name: /Reserve my spot/ }));
    expect(await screen.findByRole("alert")).toHaveTextContent("You're already booked for this class.");
  });
});

describe("BookingApp deep links", () => {
  test("a valid ?class shows only the class summary and the form", async () => {
    setup({ initial: { classId: "yin-2026-11-26-1900" } });
    expect(screen.getByText("You are booking")).toBeInTheDocument();
    expect(screen.queryByRole("group", { name: "Choose a day" })).toBeNull();
    expect(screen.getByText("Maya Fern")).toBeInTheDocument();
    expect(screen.getByLabelText("Name")).toBeInTheDocument();

    await userEvent.click(screen.getByRole("button", { name: /Choose a different class/ }));
    expect(screen.getByRole("group", { name: "Choose a day" })).toBeInTheDocument();
    expect(dayButtons()[3]).toHaveAttribute("aria-pressed", "true");
    const selected = rows().find((r) => r.getAttribute("aria-pressed") === "true")!;
    expect(selected).toHaveTextContent("Yin & Restore");
  });

  test("an unknown ?class shows the full menu with a notice", () => {
    setup({ initial: { classId: "yin-2026-11-27-0500" } });
    expect(screen.getByText("This class is no longer available. Please pick another time.")).toBeInTheDocument();
    expect(screen.getByRole("group", { name: "Choose a day" })).toBeInTheDocument();
  });

  test("a ?class that already started shows the notice", () => {
    setup({ initial: { classId: "beginner-2026-11-25-1200" } });
    expect(screen.getByText("This class is no longer available. Please pick another time.")).toBeInTheDocument();
  });

  test("?type filters the list to that class type", () => {
    setup({ initial: { type: "yin" } });
    for (const r of rows()) expect(r).toHaveTextContent("Yin & Restore");
  });

  test("?teacher filters the list to that teacher", () => {
    setup({ initial: { teacher: "jonah" } });
    for (const r of rows()) expect(r).toHaveTextContent("Jonah");
  });

  test("a ?type with nothing scheduled still names the class and offers Show all", async () => {
    setup({ initial: { type: "aerial" } });
    expect(screen.getByText(/Showing Aerial Flow classes/)).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "Show all classes" }));
    expect(rows().length).toBeGreaterThan(0);
  });

  test("a ?teacher with nothing scheduled names the teacher, never 'undefined'", () => {
    setup({ initial: { teacher: "sara" } });
    expect(screen.getByText(/Showing classes with Sara/)).toBeInTheDocument();
    expect(screen.queryByText(/undefined/)).toBeNull();
  });

  test("a ?teacher link with no class today opens the first day that teacher teaches", () => {
    // Thursday has no class with Jonah; the next one is Fri Nov 27
    const thu = new Date("2026-11-26T19:30:00Z");
    const thuSessions = expandSessions(sampleData, "2026-11-26", 14, thu);
    setup({ sessions: thuSessions, today: "2026-11-26", initial: { teacher: "jonah" } });
    expect(screen.getByText(/Friday, November 27/)).toBeInTheDocument();
    for (const r of rows()) expect(r).toHaveTextContent("Jonah");
  });

  test("a ?type link skips today when today's only class of that type has started", () => {
    // Beginner on Wed is at 12:00 and it is 12:30; the next one is Thu 17:30
    setup({ initial: { type: "beginner" } });
    expect(screen.getByText(/Thursday, November 26/)).toBeInTheDocument();
  });

  test("a ?day given with a filter is respected even when that day has no match", () => {
    setup({ initial: { teacher: "jonah", day: "2026-11-26" } });
    expect(screen.getByText(/Thursday, November 26/)).toBeInTheDocument();
  });

  test("?day opens that date", () => {
    setup({ initial: { day: "2026-11-28" } });
    expect(dayButtons()[5]).toHaveAttribute("aria-pressed", "true");
  });

  test("?day in the second week opens Next week", () => {
    setup({ initial: { day: "2026-12-03" } });
    expect(screen.getByTestId("week-label")).toHaveTextContent("Next week");
    expect(dayButtons()[3]).toHaveAttribute("aria-pressed", "true");
  });

  test("?day outside the 14-day range is ignored", () => {
    setup({ initial: { day: "2027-01-15" } });
    expect(dayButtons()[2]).toHaveAttribute("aria-pressed", "true");
  });
});
