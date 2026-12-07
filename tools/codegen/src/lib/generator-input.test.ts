import { describe, expect, test } from "bun:test";
import { dropTypedFormatPatterns } from "./generator-input";

describe("dropTypedFormatPatterns", () => {
  test("removes patterns from date, date-time and uuid strings only", () => {
    const spec = {
      properties: {
        at: { type: "string", format: "date-time", pattern: "^\\d{4}-" },
        on: { type: "string", format: "date", pattern: "^\\d{4}-" },
        id: { type: "string", format: "uuid", pattern: "^[0-9a-f-]+$" },
        email: { type: "string", format: "email", pattern: "^.+@.+$" },
        code: { type: "string", pattern: "^[A-Z]+$" },
      },
      items: [{ type: "string", format: "date-time", pattern: "^\\d" }],
    };

    expect(dropTypedFormatPatterns(spec)).toBe(4);
    expect(spec.properties.at).toEqual({ type: "string", format: "date-time" });
    expect(spec.properties.on).toEqual({ type: "string", format: "date" });
    expect(spec.properties.id).toEqual({ type: "string", format: "uuid" });
    expect(spec.properties.email.pattern).toBe("^.+@.+$");
    expect(spec.properties.code.pattern).toBe("^[A-Z]+$");
    expect(spec.items[0]).toEqual({ type: "string", format: "date-time" });
  });
});
