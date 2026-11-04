import { afterEach, describe, expect, it, vi } from "vitest";

import { typeSafeDelete } from "@/lib/agent/type-safe-agent";

const PATH =
  "/api/v1/client/certifications/{certificationId}/reactions/{emoji}";
const VARIABLES = { certificationId: 1, emoji: "FIRE" };

const stubFetch = (response: Response) =>
  vi.stubGlobal("fetch", vi.fn().mockResolvedValue(response));

describe("typeSafeDelete", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("204 는 본문이 없어도 성공 봉투로 돌려준다", async () => {
    stubFetch(new Response(null, { status: 204 }));

    const response = await typeSafeDelete(PATH, VARIABLES);

    expect(response.statusFlag).toBe(true);
    expect(response.error).toBeUndefined();
  });

  it("본문이 있으면 그대로 돌려준다", async () => {
    stubFetch(
      new Response(
        JSON.stringify({
          status: "success",
          message: "완료",
          statusFlag: true,
        }),
        { status: 200 },
      ),
    );

    const response = await typeSafeDelete(PATH, VARIABLES);

    expect(response.message).toBe("완료");
  });

  it("오류 응답은 그대로 reject 한다", async () => {
    stubFetch(
      new Response(
        JSON.stringify({
          status: "failed",
          message: "없음",
          statusFlag: false,
        }),
        { status: 404 },
      ),
    );

    await expect(typeSafeDelete(PATH, VARIABLES)).rejects.toBeDefined();
  });
});
