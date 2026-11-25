import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Schedule, durationNote } from "@/components/home/Schedule";
import { expandSessions } from "@/lib/schedule/expand";
import { sampleData } from "@/lib/data/sample";

// Wed 2026-11-25, 12:30 in Denver
const now = new Date("2026-11-25T19:30:00Z");
const sessions = expandSessions(sampleData, "2026-11-25", 7, now);

describe("home Schedule", () => {
  // the component reads the visitor's clock after mount; pin it to `now`
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(now);
  });
  afterEach(() => vi.useRealTimers());

  test("defaults to day view on Denver's today", () => {
    render(<Schedule sessions={sessions} today="2026-11-25" classTypes={sampleData.classTypes} />);
    const tabs = screen.getAllByRole("tab");
    expect(tabs).toHaveLength(7);
    expect(tabs[0]).toHaveAttribute("aria-selected", "true");
    expect(tabs[0]).toHaveTextContent("Today");
    expect(tabs[1]).toHaveTextContent("Thursday");
    expect(screen.getByRole("button", { name: "Day view" })).toHaveAttribute("aria-pressed", "true");
  });

  test("week view shows seven columns", async () => {
    render(<Schedule sessions={sessions} today="2026-11-25" classTypes={sampleData.classTypes} />);
    await userEvent.click(screen.getByRole("button", { name: "Week view" }));
    expect(screen.getByRole("button", { name: "Week view" })).toHaveAttribute("aria-pressed", "true");
    expect(screen.getAllByTestId("week-col")).toHaveLength(7);
  });

  test("each upcoming class links to /book with its class id", async () => {
    render(<Schedule sessions={sessions} today="2026-11-25" classTypes={sampleData.classTypes} />);
    await userEvent.click(screen.getAllByRole("tab")[1]);
    const links = screen.getAllByRole("link", { name: /Book this class/ });
    expect(links[0]).toHaveAttribute("href", "/book?class=gentle-2026-11-26-0630");
  });

  test("classes that already started are shown without a booking link", () => {
    render(<Schedule sessions={sessions} today="2026-11-25" classTypes={sampleData.classTypes} />);
    const cards = screen.getAllByTestId("slot");
    expect(cards).toHaveLength(4);
    // 06:30 and 12:00 have started at 12:30
    expect(within(cards[0]).queryByRole("link")).toBeNull();
    expect(within(cards[1]).queryByRole("link")).toBeNull();
    expect(within(cards[2]).getByRole("link")).toHaveAttribute("href", "/book?class=power-2026-11-25-1730");
  });

  test("duration note is derived from class types", () => {
    expect(durationNote(sampleData.classTypes)).toBe("All classes are 60 minutes except Yin & Restore (75 minutes).");
  });

  describe("stale cached page", () => {
    afterEach(() => vi.useRealTimers());

    test("moves Today forward when the visitor's clock is a day past the cached page", async () => {
      // page rendered on 11/25; visitor arrives 11/26 at 12:30 Denver time
      const eightDays = expandSessions(sampleData, "2026-11-25", 8, new Date("2026-11-25T08:00:00Z"));
      vi.useFakeTimers({ toFake: ["Date"] });
      vi.setSystemTime(new Date("2026-11-26T19:30:00Z"));
      render(<Schedule sessions={eightDays} today="2026-11-25" classTypes={sampleData.classTypes} />);
      await waitFor(() => expect(screen.getAllByTestId("slot")[0]).toHaveTextContent("Gentle Flow"));
      const cards = screen.getAllByTestId("slot");
      // Thursday: 06:30 gentle (started), 12:00 vinyasa (started), 17:30 beginner, 19:00 yin
      expect(cards[0]).toHaveTextContent("Gentle Flow");
      expect(within(cards[0]).queryByRole("link")).toBeNull();
      expect(within(cards[2]).getByRole("link")).toHaveAttribute("href", "/book?class=beginner-2026-11-26-1730");
    });
  });
});
