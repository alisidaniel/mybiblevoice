import { beforeEach, describe, expect, it, vi } from "vitest";
import { studiesApi } from "./endpoints";
import { bibleTopicService } from "./bibleTopicService";

vi.mock("./endpoints", () => ({
  studiesApi: { create: vi.fn() },
}));

describe("bibleTopicService", () => {
  beforeEach(() => {
    vi.resetAllMocks();
  });

  it("returns displayable topic metadata for searches", async () => {
    const topics = await bibleTopicService.search("wisdom");

    expect(topics).toHaveLength(1);
    expect(topics[0]).toMatchObject({
      id: "wisdom",
      icon: "flame",
      aliases: [],
      relatedTopics: [],
      verses: [],
      gradientClass: "from-[#2A2A2E] to-[#131316]",
    });
  });

  it("adapts a study response to the topic study result shape", async () => {
    vi.mocked(studiesApi.create).mockResolvedValue({
      id: "study-1",
      topic: "Peace",
      content: "Study content",
      verse_refs: ["unverified reference"],
      credits_spent: 5,
      from_cache: false,
      depth: "balanced",
    });

    const result = await bibleTopicService.generateStudy({
      topicId: "peace",
      focus: "context",
      translation: "KJV",
    });

    expect(studiesApi.create).toHaveBeenCalledWith("Peace", "KJV", "balanced");
    expect(result).toEqual({
      id: "study-1",
      topic: "Peace",
      content: "Study content",
      verseRefs: ["unverified reference"],
      creditsSpent: 5,
      fromCache: false,
      depth: "balanced",
    });
  });

  it("rejects unknown topics before requesting a study", async () => {
    await expect(
      bibleTopicService.generateStudy({
        topicId: "unknown",
        focus: "all",
        translation: "BSB",
      })
    ).rejects.toThrow("Unknown topic: unknown");
    expect(studiesApi.create).not.toHaveBeenCalled();
  });
});
