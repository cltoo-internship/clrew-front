import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { CertificationGrid } from "@/components/challenge/certification-grid";
import { Certification } from "@/core/challenge/types";

vi.mock("next-intl", () => ({
  useTranslations: () => (key: string, values?: Record<string, unknown>) =>
    values ? `${key}:${JSON.stringify(values)}` : key,
}));

const certification = (
  id: number,
  overrides: Partial<Certification> = {},
): Certification => ({
  id,
  raceId: 7,
  raceName: "서울마라톤",
  memberId: 2,
  memberName: "수진",
  card: { template: "BASIC", colorIndex: 0, stickers: [] },
  runDate: "2026-10-27",
  distanceKm: 5.2,
  durationSeconds: 1788,
  reactions: [],
  reactorCount: 0,
  mine: false,
  createdAt: "2026-10-27T09:00:00",
  ...overrides,
});

describe("CertificationGrid", () => {
  afterEach(cleanup);

  it("상위 이모지 2개와 전체 응원 수를 보여 준다", () => {
    render(
      <CertificationGrid
        certifications={[
          certification(1, {
            reactions: [
              { emoji: "CLAP", count: 4, reactedByMe: false },
              { emoji: "FIRE", count: 12, reactedByMe: false },
              { emoji: "MUSCLE", count: 5, reactedByMe: false },
            ],
          }),
        ]}
        onSelect={vi.fn()}
      />,
    );

    expect(screen.getByText("🔥")).not.toBeNull();
    expect(screen.getByText("💪")).not.toBeNull();
    expect(screen.queryByText("👏")).toBeNull();
    expect(screen.getByText("21")).not.toBeNull();
  });

  it("응원이 없으면 응원 표시를 숨긴다", () => {
    const { container } = render(
      <CertificationGrid
        certifications={[certification(1)]}
        onSelect={vi.fn()}
      />,
    );

    expect(screen.queryByText("0")).toBeNull();
    expect(container.querySelector("[data-reaction-summary]")).toBeNull();
  });

  it("닉네임을 보여 주고 카드를 누르면 그 인증을 고른다", () => {
    const onSelect = vi.fn<(certificationId: number) => void>();
    render(
      <CertificationGrid
        certifications={[
          certification(1),
          certification(2, { memberName: "도윤" }),
        ]}
        onSelect={onSelect}
      />,
    );

    expect(screen.getByText("도윤")).not.toBeNull();

    fireEvent.click(
      screen.getByRole("button", { name: 'openDetail:{"name":"도윤"}' }),
    );

    expect(onSelect).toHaveBeenCalledWith(2);
  });
});
