import { describe, expect, test } from "vitest";
import { render, screen, within } from "@testing-library/react";
import { Pricing } from "@/components/home/Pricing";
import { Faq } from "@/components/home/Faq";
import { Contact } from "@/components/home/Contact";
import { sampleData } from "@/lib/data/sample";

describe("Pricing", () => {
  test("featured plan uses the brick highlight, others the warm card", () => {
    render(<Pricing plans={sampleData.plans} />);
    const cards = screen.getAllByTestId("plan");
    expect(cards).toHaveLength(4);
    expect(cards[0]).toHaveClass("price", "hl");
    expect(cards[1]).toHaveClass("price");
    expect(cards[1]).not.toHaveClass("hl");
  });

  test("every Choose link goes to /book", () => {
    render(<Pricing plans={sampleData.plans} />);
    const links = screen.getAllByRole("link", { name: /Choose/ });
    expect(links).toHaveLength(4);
    for (const l of links) expect(l).toHaveAttribute("href", "/book");
  });
});

describe("Faq", () => {
  test("uses native details with the summary text wrapped in a span", () => {
    const { container } = render(<Faq capacity={12} />);
    const details = container.querySelectorAll("details");
    expect(details).toHaveLength(4);
    const summary = details[0].querySelector("summary")!;
    expect(summary.firstElementChild?.tagName).toBe("SPAN");
    expect(summary).toHaveTextContent("What should I bring?");
  });
});

describe("Contact", () => {
  test("shows address and hours from studio data", () => {
    render(<Contact studio={sampleData.studio} />);
    const address = screen.getByText(/1234 Example Avenue/, { selector: "p" });
    expect(address).toHaveTextContent("Denver, CO 80202");
    expect(screen.getByText(/Mon–Fri 6 AM–8 PM/)).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /Open in Maps/ })).toHaveAttribute("href", sampleData.studio.mapLink);
  });

  test("uses the sheet's Google Maps embed url when set", () => {
    const studio = { ...sampleData.studio, mapEmbedUrl: "https://www.google.com/maps/embed?pb=x" };
    const { container } = render(<Contact studio={studio} />);
    const iframe = container.querySelector("iframe")!;
    expect(iframe).toHaveAttribute("src", studio.mapEmbedUrl);
    expect(iframe).toHaveAttribute("title", "Map to Fernlight Yoga Studio");
  });

  test("always shows a real Google map, built from the address when no embed url is set", () => {
    const { container } = render(<Contact studio={sampleData.studio} />);
    const iframe = container.querySelector("iframe")!;
    expect(iframe).toHaveAttribute(
      "src",
      "https://www.google.com/maps?q=1234%20Example%20Avenue%2C%20Denver%2C%20CO%2080202&output=embed",
    );
    expect(within(container).queryByTestId("map-illustration")).toBeNull();
  });
});
