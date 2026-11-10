import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { CheerReactions } from "@/components/challenge/cheer-reactions";
import { CertificationReaction } from "@/core/challenge/types";

vi.mock("next-intl", () => ({
  useTranslations: () => (key: string, values?: Record<string, unknown>) =>
    values ? `${key}:${JSON.stringify(values)}` : key,
}));

const FIRE: CertificationReaction = {
  emoji: "FIRE",
  count: 12,
  reactedByMe: true,
};
const CLAP: CertificationReaction = {
  emoji: "CLAP",
  count: 4,
  reactedByMe: false,
};

const onToggle = vi.fn<(emoji: CertificationReaction["emoji"]) => void>();
const allowLogin = vi.fn<(action?: () => void) => void>(action => action?.());

const renderReactions = (
  props: Partial<React.ComponentProps<typeof CheerReactions>> = {},
) =>
  render(
    <CheerReactions
      reactions={[FIRE, CLAP]}
      firstReactorName="수진"
      reactorCount={18}
      onToggle={onToggle}
      requireLogin={allowLogin}
      {...props}
    />,
  );

const pickerButtons = () =>
  Array.from(
    screen
      .getByRole("group", { name: "pickerLabel" })
      .querySelectorAll("button"),
  );

describe("CheerReactions", () => {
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

  it("overlay 는 많이 받은 순으로 한 줄에 놓고 밀어서 나머지를 본다", () => {
    renderReactions({
      tone: "overlay",
      reactions: [
        CLAP,
        { emoji: "MUSCLE", count: 2, reactedByMe: false },
        FIRE,
      ],
    });

    const chips = screen
      .getAllByRole("button")
      .filter(button => /\d/.test(button.textContent ?? ""));

    expect(chips.map(chip => chip.textContent)).toEqual(["🔥12", "👏4", "💪2"]);
    expect(chips[0].parentElement?.className).toContain("overflow-x-auto");
  });

  it("overlay 는 응원 수가 바뀌어도 칩 자리를 옮기지 않는다", () => {
    const { rerender } = renderReactions({
      tone: "overlay",
      reactions: [FIRE, CLAP],
    });

    rerender(
      <CheerReactions
        tone="overlay"
        reactions={[
          { ...FIRE, count: 11, reactedByMe: false },
          { ...CLAP, count: 13 },
        ]}
        firstReactorName="수진"
        reactorCount={18}
        onToggle={onToggle}
        requireLogin={allowLogin}
      />,
    );

    const chips = screen
      .getAllByRole("button")
      .filter(button => /\d/.test(button.textContent ?? ""));
    expect(chips.map(chip => chip.textContent)).toEqual(["🔥11", "👏13"]);
  });

  it("이모지별 칩을 보여 주고 누르면 그 이모지를 토글한다", () => {
    renderReactions();

    fireEvent.click(screen.getByRole("button", { name: /👏/ }));

    expect(onToggle).toHaveBeenCalledWith("CLAP");
  });

  it("내가 응원한 칩만 선택 상태다", () => {
    renderReactions();

    expect(
      screen.getByRole("button", { name: /🔥/ }).getAttribute("aria-pressed"),
    ).toBe("true");
    expect(
      screen.getByRole("button", { name: /👏/ }).getAttribute("aria-pressed"),
    ).toBe("false");
  });

  it("2명 이상이면 최초 응원자 외 n명으로 보여 준다", () => {
    renderReactions();

    expect(
      screen.getByText('reactedMany:{"name":"수진","count":17}'),
    ).not.toBeNull();
  });

  it("1명이면 그 사람 이름만 보여 준다", () => {
    renderReactions({ reactorCount: 1 });

    expect(screen.getByText('reactedOne:{"name":"수진"}')).not.toBeNull();
  });

  it("응원이 없거나 이름을 모르면 문구를 숨긴다", () => {
    renderReactions({ reactorCount: 0, firstReactorName: undefined });
    expect(screen.queryByText(/reacted/)).toBeNull();
    cleanup();

    renderReactions({ reactorCount: 2, firstReactorName: undefined });
    expect(screen.queryByText(/reacted/)).toBeNull();
  });

  it("＋ 응원을 누르면 10종을 시안 순서로 열고, 눌러도 닫히지 않는다", () => {
    renderReactions();

    fireEvent.click(screen.getByRole("button", { name: "cheer" }));

    expect(pickerButtons().map(button => button.textContent)).toEqual([
      "👍",
      "❤️",
      "🔥",
      "👏",
      "💪",
      "🎉",
      "😍",
      "🙌",
      "🏃",
      "🏅",
    ]);

    fireEvent.click(pickerButtons()[0]);

    expect(onToggle).toHaveBeenCalledWith("THUMBS_UP");
    expect(pickerButtons().length).toBe(10);
  });

  it("툴팁에서 내가 응원한 이모지만 눌린 상태다", () => {
    renderReactions();

    fireEvent.click(screen.getByRole("button", { name: "cheer" }));

    expect(
      pickerButtons()
        .filter(button => button.getAttribute("aria-pressed") === "true")
        .map(button => button.textContent),
    ).toEqual(["🔥"]);
  });

  it("비로그인이면 툴팁을 열지 않고 로그인 안내를 부른다", () => {
    const requireLogin = vi.fn<(action?: () => void) => void>();
    renderReactions({ requireLogin });

    fireEvent.click(screen.getByRole("button", { name: "cheer" }));

    expect(requireLogin).toHaveBeenCalledTimes(1);
    expect(screen.queryByRole("group", { name: "pickerLabel" })).toBeNull();
  });
});
