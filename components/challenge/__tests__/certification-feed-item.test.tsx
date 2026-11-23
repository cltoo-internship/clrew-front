import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { CertificationFeedItem } from "@/components/challenge/certification-feed-item";
import { Certification } from "@/core/challenge/types";

vi.mock("next-intl", () => ({
  useTranslations: () => (key: string, values?: Record<string, unknown>) =>
    values ? `${key}:${JSON.stringify(values)}` : key,
}));

const CERTIFICATION: Certification = {
  id: 31,
  raceId: 7,
  raceName: "서울마라톤",
  memberId: 2,
  memberName: "수진",
  card: { template: "BASIC", colorIndex: 0, stickers: [] },
  runDate: "2026-10-27",
  distanceKm: 5.2,
  durationSeconds: 1788,
  reactions: [],
  firstReactorName: null,
  reactorCount: 0,
  mine: false,
  createdAt: "2026-10-27T09:00:00",
};

describe("CertificationFeedItem", () => {
  afterEach(cleanup);

  it("카드를 누르면 그 인증의 상세를 연다", () => {
    const onSelect = vi.fn<(certificationId: number) => void>();
    render(
      <CertificationFeedItem
        certification={CERTIFICATION}
        onSelect={onSelect}
        onToggleReaction={vi.fn()}
        requireLogin={vi.fn()}
      />,
    );

    fireEvent.click(
      screen.getByRole("button", { name: 'openDetail:{"name":"수진"}' }),
    );

    expect(onSelect).toHaveBeenCalledWith(31);
  });
});
