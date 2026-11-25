import { expect, test, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import ErrorPage from "@/app/error";

test("branded error page offers retry and a way home", async () => {
  const reset = vi.fn();
  vi.spyOn(console, "error").mockImplementation(() => {});
  render(<ErrorPage error={new Error("sheet down")} reset={reset} />);
  expect(screen.getByRole("heading", { name: /moment/i })).toBeInTheDocument();
  await userEvent.click(screen.getByRole("button", { name: "Try again" }));
  expect(reset).toHaveBeenCalled();
  expect(screen.getByRole("link", { name: /studio/i })).toHaveAttribute("href", "/");
});
