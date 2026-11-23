import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { CertificationDetailDialog } from "@/components/challenge/certification-detail-dialog";
import { CheerEmoji } from "@/core/challenge/enums";
import { Certification } from "@/core/challenge/types";

vi.mock("next-intl", () => ({
  useTranslations: () => (key: string, values?: Record<string, unknown>) =>
    values ? `${key}:${JSON.stringify(values)}` : key,
}));

const CERTIFICATION: Certification = {
  id: 1,
  raceId: 7,
  raceName: "서울마라톤",
  memberId: 2,
  memberName: "수진",
  card: { template: "BASIC", colorIndex: 0, stickers: [] },
  runDate: "2026-10-27",
  distanceKm: 5.2,
  durationSeconds: 1788,
  reactions: [{ emoji: "FIRE", count: 12, reactedByMe: true }],
  firstReactorName: "하늘",
  reactorCount: 12,
  mine: false,
  createdAt: "2026-10-27T09:00:00",
};

const onClose = vi.fn<() => void>();
const onShare = vi.fn<() => void>();
const onToggleReaction = vi.fn<(emoji: CheerEmoji) => void>();
const requireLogin = vi.fn<(action?: () => void) => void>(action => action?.());

const renderDialog = (
  certification: Certification | null = CERTIFICATION,
  open = true,
  readOnly = false,
) =>
  render(
    <CertificationDetailDialog
      certification={certification}
      open={open}
      onClose={onClose}
      onShare={onShare}
      onToggleReaction={onToggleReaction}
      requireLogin={requireLogin}
      readOnly={readOnly}
    />,
  );

describe("CertificationDetailDialog", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.stubGlobal(
      "ResizeObserver",
      class {
        observe() {}
        unobserve() {}
        disconnect() {}
      },
    );
  });

  afterEach(() => {
    cleanup();
    vi.unstubAllGlobals();
  });

  it("닉네임과 러닝 날짜와 응원을 보여 준다", () => {
    renderDialog();

    expect(screen.getByText("수진")).not.toBeNull();
    expect(screen.getByText('runDate:{"date":"10.27(화)"}')).not.toBeNull();

    fireEvent.click(screen.getByRole("button", { name: /🔥/ }));

    expect(onToggleReaction).toHaveBeenCalledWith("FIRE");
  });

  it("최초 응원자 문구는 보여 주지 않는다", () => {
    renderDialog();

    expect(screen.queryByText(/reacted/)).toBeNull();
  });

  it("남의 카드에는 공유 버튼이 없다", () => {
    renderDialog();

    expect(screen.queryByRole("button", { name: "share" })).toBeNull();
  });

  it("내 카드에만 공유 버튼이 있다", () => {
    renderDialog({ ...CERTIFICATION, mine: true });

    fireEvent.click(screen.getByRole("button", { name: "share" }));

    expect(onShare).toHaveBeenCalledTimes(1);
  });

  it("남의 카드에는 응원 버튼이 있고, 내 카드에는 없다", () => {
    renderDialog();
    expect(screen.queryByRole("button", { name: "cheer" })).not.toBeNull();
    cleanup();

    renderDialog({ ...CERTIFICATION, mine: true });
    expect(screen.queryByRole("button", { name: "cheer" })).toBeNull();
  });

  it("내 카드는 받은 응원을 보기만 하고, 받은 응원이 없으면 공유 버튼만 둔다", () => {
    renderDialog({ ...CERTIFICATION, mine: true });
    expect(screen.queryByRole("button", { name: /🔥/ })).not.toBeNull();
    cleanup();

    renderDialog({ ...CERTIFICATION, mine: true, reactions: [] });
    expect(
      screen.getAllByRole("button").map(button => button.textContent),
    ).toEqual(["share"]);
  });

  it("인증이 마감된 대회에서는 남의 카드에도 응원 버튼을 두지 않는다", () => {
    renderDialog(CERTIFICATION, true, true);

    expect(screen.queryByRole("button", { name: "cheer" })).toBeNull();
  });

  it("고른 인증이 없거나 닫힌 상태면 그리지 않는다", () => {
    renderDialog(null);
    expect(screen.queryByRole("dialog")).toBeNull();
    cleanup();

    renderDialog(CERTIFICATION, false);
    expect(screen.queryByRole("dialog")).toBeNull();
  });

  it("Esc 로 닫으면 onClose 를 부른다", () => {
    renderDialog();

    fireEvent.keyDown(screen.getByRole("dialog"), { key: "Escape" });

    expect(onClose).toHaveBeenCalledTimes(1);
  });
});
