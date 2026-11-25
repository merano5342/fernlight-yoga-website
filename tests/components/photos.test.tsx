import { expect, test } from "vitest";
import { render, screen } from "@testing-library/react";
import { Hero } from "@/components/home/Hero";
import { StudioRows } from "@/components/home/StudioRows";
import { sampleData } from "@/lib/data/sample";

const srcOf = (el: HTMLElement) => decodeURIComponent(el.getAttribute("src") ?? "");

test("hero shows the studio-room photo", () => {
  render(<Hero studio={sampleData.studio} />);
  const img = screen.getByRole("img", { name: /Sunlit Fernlight studio/ });
  expect(img.tagName).toBe("IMG");
  expect(srcOf(img)).toContain("/images/studio-room.jpg");
});

test("studio rows show their three photos", () => {
  render(<StudioRows capacity={12} />);
  expect(srcOf(screen.getByRole("img", { name: "A small group, a calm room" }))).toContain("/images/class-in-session.jpg");
  expect(srcOf(screen.getByRole("img", { name: "Everything you need is here" }))).toContain("/images/props-shelf.jpg");
  expect(srcOf(screen.getByRole("img", { name: "Time to slow down" }))).toContain("/images/yin-setup.jpg");
});
