import { describe, expect, it } from "vitest";
import { parseReference } from "./parseReference";

describe("parseReference", () => {
  it("accepts book codes and shows full names", () => {
    expect(parseReference("JHN 14:27")).toMatchObject({ bookId: "JHN", label: "John 14:27" });
    expect(parseReference("2TH 3:16-18")).toMatchObject({
      bookId: "2TH",
      verse: 16,
      verseEnd: 18,
      label: "2 Thessalonians 3:16-18",
    });
  });

  it("keeps full-name references as written", () => {
    expect(parseReference("Psalm 46:10")).toMatchObject({ bookId: "PSA", label: "Psalm 46:10" });
  });

  it("rejects unknown books and chapter-only references", () => {
    expect(parseReference("XYZ 1:1")).toBeNull();
    expect(parseReference("Matthew 5")).toBeNull();
  });
});
