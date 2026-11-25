import { expect, test } from "vitest";
import { render, screen } from "@testing-library/react";
import { Teachers } from "@/components/home/Teachers";
import { sampleData } from "@/lib/data/sample";

test("a teacher photo URL from the sheet is used as-is (no image optimizer host config needed)", () => {
  const teachers = { ...sampleData.teachers, maya: { ...sampleData.teachers.maya, photo: "https://example.com/maya.jpg" } };
  render(<Teachers teachers={teachers} />);
  expect(screen.getByRole("img", { name: "Maya Fern" })).toHaveAttribute("src", "https://example.com/maya.jpg");
});
