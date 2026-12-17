import { describe, expect, it } from "vitest";
import { metadata } from "../app/layout";

describe("admin metadata", () => {
  it("has the browser tab title and unchanged description", () => {
    expect(metadata.title).toBe("Panel managera · Rezerwo");
    expect(metadata.description).toBe("Sale i rezerwacje biura");
  });
});
