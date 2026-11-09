import { render } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { AvatarStack } from "@/components/ui/avatar-stack";
import { TodayCertifiedMember } from "@/core/challenge/types";

const createMembers = (count: number): TodayCertifiedMember[] =>
  Array.from({ length: count }, (_, index) => ({
    memberId: index + 1,
    memberName: `러너${index + 1}`,
  }));

const findAvatars = (container: HTMLElement) =>
  Array.from(container.firstElementChild?.children ?? []) as HTMLElement[];

describe("AvatarStack", () => {
  it("members 가 비면 아무것도 그리지 않는다", () => {
    const { container } = render(<AvatarStack members={[]} />);

    expect(container.firstChild).toBeNull();
  });

  it("기본으로 4명까지만 그린다", () => {
    const { container } = render(<AvatarStack members={createMembers(5)} />);

    expect(findAvatars(container)).toHaveLength(4);
  });

  it("max 를 넘기면 그 수까지만 그린다", () => {
    const { container } = render(
      <AvatarStack members={createMembers(4)} max={2} />,
    );

    expect(findAvatars(container)).toHaveLength(2);
  });

  it("탈퇴 회원처럼 memberName 이 없으면 ? 로 그린다", () => {
    const { container } = render(
      <AvatarStack members={[{ memberId: 1 }, ...createMembers(1)]} />,
    );

    expect(findAvatars(container).map(avatar => avatar.textContent)).toEqual([
      "?",
      "러",
    ]);
  });

  it("앞사람(가장 최근에 인증한 사람)이 위로 겹친다", () => {
    const { container } = render(<AvatarStack members={createMembers(3)} />);
    const zIndexes = findAvatars(container).map(avatar =>
      Number(avatar.style.zIndex),
    );

    expect(zIndexes).toEqual([3, 2, 1]);
  });
});
