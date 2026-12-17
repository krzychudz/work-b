import { describe, expect, it } from "vitest";
import { metadata } from "../app/layout";

describe("booking metadata", () => {
  it("has the browser tab title and unchanged description", () => {
    expect(metadata.title).toBe("Rezerwacja sal · Rezerwo");
    expect(metadata.description).toBe("Rezerwacja sal w biurach w Warszawie i Lizbonie");
  });
});
