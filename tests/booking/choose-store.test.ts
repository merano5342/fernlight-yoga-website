import { expect, test } from "vitest";
import { chooseStore } from "@/lib/booking/choose-store";

test("uses the sheet whenever it is configured", () => {
  expect(chooseStore({ configured: true, vercelEnv: "production" })).toBe("sheet");
  expect(chooseStore({ configured: true, vercelEnv: undefined })).toBe("sheet");
});

test("uses memory locally and on preview deploys without a sheet", () => {
  expect(chooseStore({ configured: false, vercelEnv: undefined })).toBe("memory");
  expect(chooseStore({ configured: false, vercelEnv: "preview" })).toBe("memory");
});

test("refuses to take bookings on the production site without a sheet", () => {
  expect(chooseStore({ configured: false, vercelEnv: "production" })).toBe("unavailable");
});
