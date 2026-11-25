import { describe, expect, test } from "vitest";
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Header } from "@/components/site/Header";

describe("Header", () => {
  test("links to the eight sections in order", () => {
    render(<Header />);
    const nav = screen.getByRole("navigation", { name: "Main" });
    const hrefs = within(nav)
      .getAllByRole("link")
      .map((a) => a.getAttribute("href"));
    expect(hrefs).toEqual([
      "#about",
      "#studio",
      "#schedule",
      "#classes",
      "#teachers",
      "#pricing",
      "#faq",
      "#contact",
      "/book",
    ]);
    expect(within(nav).getByRole("link", { name: "Book a class" })).toHaveAttribute("href", "/book");
  });

  test("has a menu button that toggles aria-expanded", async () => {
    render(<Header />);
    const btn = screen.getByRole("button", { name: "Menu" });
    expect(btn).toHaveAttribute("aria-expanded", "false");
    await userEvent.click(btn);
    expect(btn).toHaveAttribute("aria-expanded", "true");
  });

  test("closes the menu after a link is chosen", async () => {
    render(<Header />);
    const btn = screen.getByRole("button", { name: "Menu" });
    await userEvent.click(btn);
    await userEvent.click(screen.getByRole("link", { name: "Pricing" }));
    expect(btn).toHaveAttribute("aria-expanded", "false");
  });
});
