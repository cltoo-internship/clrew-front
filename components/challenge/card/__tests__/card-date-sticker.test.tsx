import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";

import { CardDateContent } from "@/components/challenge/card/card-date-sticker";
import { getCardDateFigures } from "@/core/challenge/utils";

describe("getCardDateFigures", () => {
  it("러닝 날짜로 월.일 · 연도 · 요일을 만든다", () => {
    expect(getCardDateFigures("2026-10-27")).toEqual({
      monthDay: "10.27",
      year: "2026",
      weekdayEn: "TUESDAY",
      weekdayEnShort: "TUE",
      weekdayKo: "화요일",
    });
  });

  it("날짜가 바뀌면 요일도 바뀐다", () => {
    expect(getCardDateFigures("2026-11-01").weekdayEn).toBe("SUNDAY");
    expect(getCardDateFigures("2026-11-01").weekdayKo).toBe("일요일");
  });
});

describe("CardDateContent", () => {
  afterEach(cleanup);

  it("스타일 1 은 날짜 · 요일 · 연도와 TODAY'S RUN 을 그린다", () => {
    render(<CardDateContent stickerKey="DATE_1_BLACK" runDate="2026-10-27" />);

    expect(screen.getByText("10.27")).not.toBeNull();
    expect(screen.getByText("TUESDAY")).not.toBeNull();
    expect(screen.getByText(/2026\s+·\s+TODAY'S RUN/)).not.toBeNull();
  });

  it("스타일 2 는 요일 약자를 함께 그린다", () => {
    render(<CardDateContent stickerKey="DATE_2_WHITE" runDate="2026-10-27" />);

    expect(screen.getByText("TUE")).not.toBeNull();
    expect(screen.getByText(/2026\s+·\s+TUESDAY/)).not.toBeNull();
  });

  it("스타일 3 은 한글 요일과 라벨을 그린다", () => {
    render(<CardDateContent stickerKey="DATE_3_BLACK" runDate="2026-10-27" />);

    expect(screen.getByText(/2026\s+·\s+화요일/)).not.toBeNull();
    expect(screen.getByText("날짜")).not.toBeNull();
    expect(screen.getByText("연도")).not.toBeNull();
  });
});
