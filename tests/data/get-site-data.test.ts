import { describe, expect, test, vi } from "vitest";
import { loadSiteData } from "@/lib/data/load-site-data";
import { siteDataToTabs } from "@/lib/sheets/serialize";
import { sampleData } from "@/lib/data/sample";

describe("loadSiteData", () => {
  test("returns sample data when no sheet is configured", async () => {
    const readTabs = vi.fn();
    const data = await loadSiteData({ configured: false, readTabs });
    expect(data).toEqual(sampleData);
    expect(readTabs).not.toHaveBeenCalled();
  });

  test("reads and parses the sheet when configured", async () => {
    const tabs = siteDataToTabs(sampleData);
    tabs.studio.find((r) => r[0] === "capacity")![1] = "10";
    const data = await loadSiteData({ configured: true, readTabs: async () => tabs });
    expect(data.studio.capacity).toBe(10);
  });

  test("repairs the sheet structure before reading it", async () => {
    const order: string[] = [];
    await loadSiteData({
      configured: true,
      ensure: async () => void order.push("ensure"),
      readTabs: async () => (order.push("read"), siteDataToTabs(sampleData)),
    });
    expect(order).toEqual(["ensure", "read"]);
  });

  test("propagates sheet errors instead of silently using samples", async () => {
    await expect(
      loadSiteData({ configured: true, readTabs: async () => { throw new Error("network down"); } }),
    ).rejects.toThrow("network down");
  });

  test("during the deploy build, a sheet error falls back to sample data so the deploy still succeeds", async () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    const data = await loadSiteData({
      configured: true,
      building: true,
      readTabs: async () => {
        throw new Error("Google Sheets API has not been used in project 123");
      },
    });
    expect(data).toEqual(sampleData);
    expect(warn).toHaveBeenCalledWith(expect.stringContaining("Google Sheets API has not been used"));
    warn.mockRestore();
  });

  test("logs parse warnings", async () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    const tabs = siteDataToTabs(sampleData);
    tabs.schedule.push(["mon", "bad", "vinyasa", "maya"]);
    await loadSiteData({ configured: true, readTabs: async () => tabs });
    expect(warn).toHaveBeenCalledTimes(1);
    warn.mockRestore();
  });
});
