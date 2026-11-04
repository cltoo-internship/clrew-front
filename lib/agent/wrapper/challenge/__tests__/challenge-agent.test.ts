import { beforeEach, describe, expect, it, vi } from "vitest";

import { CertificationRequest } from "@/core/challenge/types";
import { ChallengeAgent } from "@/lib/agent/wrapper/challenge/challenge-agent";

const { postForm } = vi.hoisted(() => ({ postForm: vi.fn() }));

vi.mock("@/lib/agent/agent", () => ({ requests: { postForm } }));

const request: CertificationRequest = {
  raceIds: [1, 2],
  distanceKm: 5.2,
  durationSeconds: 1788,
  card: { template: "BASIC", colorIndex: 0, stickers: [] },
  image: null,
};

describe("ChallengeAgent.createCertification", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    postForm.mockResolvedValue({ status: "success", statusFlag: true });
  });

  it("기록은 query, card 는 JSON 파트로 보내고 사진이 없으면 image 파트가 없다", async () => {
    await ChallengeAgent.createCertification(request);

    const [url, formData] = postForm.mock.calls[0];
    const card = formData.get("card");

    expect(url).toBe(
      "/api/v1/client/certifications?raceIds=1%2C2&distanceKm=5.2&durationSeconds=1788",
    );
    expect(card.type).toBe("application/json");
    expect(JSON.parse(await card.text())).toEqual(request.card);
    expect(formData.has("image")).toBe(false);
  });

  it("사진이 있으면 image 파트로 보낸다", async () => {
    const image = new File(["photo"], "run.jpg", { type: "image/jpeg" });

    await ChallengeAgent.createCertification({ ...request, image });

    const [, formData] = postForm.mock.calls[0];
    expect(formData.get("image").name).toBe("run.jpg");
  });
});
