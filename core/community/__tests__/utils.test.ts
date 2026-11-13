import { describe, expect, it } from "vitest";

import { getCommunityContentPermission } from "@/core/community/utils";

const AUTHOR_ID = 1;

describe("getCommunityContentPermission", () => {
  it("작성자는 지우기만 할 수 있다", () => {
    expect(
      getCommunityContentPermission(AUTHOR_ID, { id: AUTHOR_ID, role: "USER" }),
    ).toEqual({ canDelete: true, deleteAsAdmin: false, canReport: false });
  });

  it("다른 회원은 신고만 할 수 있다", () => {
    expect(
      getCommunityContentPermission(AUTHOR_ID, { id: 2, role: "USER" }),
    ).toEqual({ canDelete: false, deleteAsAdmin: false, canReport: true });
  });

  it("비로그인은 신고만 보인다", () => {
    expect(getCommunityContentPermission(AUTHOR_ID, null)).toEqual({
      canDelete: false,
      deleteAsAdmin: false,
      canReport: true,
    });
  });

  it("관리자는 남의 글을 관리자 API 로 지우고 신고할 수 있다", () => {
    expect(
      getCommunityContentPermission(AUTHOR_ID, { id: 2, role: "ADMIN" }),
    ).toEqual({ canDelete: true, deleteAsAdmin: true, canReport: true });
  });

  it("관리자 본인 글은 작성자로 지운다", () => {
    expect(
      getCommunityContentPermission(AUTHOR_ID, {
        id: AUTHOR_ID,
        role: "ADMIN",
      }),
    ).toEqual({ canDelete: true, deleteAsAdmin: false, canReport: false });
  });
});
