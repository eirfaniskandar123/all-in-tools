import { describe, expect, it } from "vitest";
import { changedAgo } from "./time-ago";

describe("changedAgo", () => {
  const now = new Date(2026, 11, 3, 15, 0).getTime();
  const at = (...a: [number, number, number, number?, number?]) => new Date(...a).getTime();
  it("says how long ago a theme changed", () => {
    expect(changedAgo(now - 20_000, now)).toBe("Changed just now");
    expect(changedAgo(now - 60_000, now)).toBe("Changed 1 minute ago");
    expect(changedAgo(now - 10 * 60_000, now)).toBe("Changed 10 minutes ago");
    expect(changedAgo(now - 3 * 3_600_000, now)).toBe("Changed 3 hours ago");
    expect(changedAgo(at(2026, 11, 2, 9), now)).toBe("Changed yesterday");
    expect(changedAgo(at(2026, 10, 30, 9), now)).toBe("Changed 3 days ago");
    expect(changedAgo(at(2026, 10, 1), now)).toBe("Changed 1 Nov");
    expect(changedAgo(at(2025, 4, 9), now)).toBe("Changed 9 May 2025");
    expect(changedAgo(0, now)).toBeUndefined();
  });
});
