import { describe, expect, it } from "vitest";

import { getRaceDetailTabHref } from "@/core/race/utils";

const PATHNAME = "/ko/races/7";

describe("getRaceDetailTabHref", () => {
  it("함께 달려요로 바꾸면 tab=run 을 붙이고 들어온 하단 탭(from)은 그대로 둔다", () => {
    expect(
      getRaceDetailTabHref(
        PATHNAME,
        new URLSearchParams("from=community"),
        "run",
      ),
    ).toBe("/ko/races/7?from=community&tab=run");
  });

  it("정보 나눠요로 바꾸면 tab 만 빼고 from 은 그대로 둔다", () => {
    expect(
      getRaceDetailTabHref(
        PATHNAME,
        new URLSearchParams("from=my&tab=run"),
        "info",
      ),
    ).toBe("/ko/races/7?from=my");
  });

  it("남는 쿼리가 없으면 경로만 돌려준다", () => {
    expect(
      getRaceDetailTabHref(PATHNAME, new URLSearchParams("tab=run"), "info"),
    ).toBe(PATHNAME);
  });
});
