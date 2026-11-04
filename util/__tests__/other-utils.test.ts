import { describe, expect, it } from "vitest";

import { cn, formatPhoneNumber, isPathActive } from "@/util/other-utils";

describe("cn", () => {
  it("시맨틱 폰트 클래스는 text-color 와 충돌하지 않는다", () => {
    // tailwind-merge 기본 설정이면 text-white 가 지워져 검정 배경 위 글자가 안 보이는 버그가 난다
    expect(cn("text-white", "text-title-bold-16")).toBe(
      "text-white text-title-bold-16",
    );
  });

  it("같은 그룹의 뒤 클래스가 앞 클래스를 덮는다", () => {
    expect(cn("px-2", "px-4")).toBe("px-4");
  });

  it("숫자 radius 는 앞의 radius 를 덮는다", () => {
    // tailwind-merge 기본 설정이면 다 남아서 CSS 순서상 rounded-md 가 이긴다
    expect(cn("rounded-md", "rounded-6", "rounded-12")).toBe("rounded-12");
    expect(cn("rounded-full", "rounded-16")).toBe("rounded-16");
  });

  it("뒤에 온 radius 가 숫자가 아니어도 덮는다", () => {
    expect(cn("rounded-8", "rounded-full")).toBe("rounded-full");
    expect(cn("rounded-8", "rounded-[10px]")).toBe("rounded-[10px]");
  });

  it("방향이 다른 숫자 radius 는 충돌하지 않는다", () => {
    expect(cn("rounded-t-24", "rounded-b-8")).toBe("rounded-t-24 rounded-b-8");
  });
});

describe("formatPhoneNumber", () => {
  it("숫자만 남겨 하이픈을 넣는다", () => {
    expect(formatPhoneNumber("01012345678")).toBe("010-1234-5678");
    expect(formatPhoneNumber("010-1234-5678")).toBe("010-1234-5678");
  });
});

describe("isPathActive", () => {
  it("정확히 같거나 하위 경로면 활성", () => {
    expect(isPathActive("/dashboard", "/dashboard")).toBe(true);
    expect(isPathActive("/dashboard/samples/1", "/dashboard/samples")).toBe(
      true,
    );
    expect(
      isPathActive("/dashboard/samples-archive", "/dashboard/samples"),
    ).toBe(false);
  });
});
