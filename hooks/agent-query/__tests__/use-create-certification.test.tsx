import { act, renderHook } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { DEFAULT_CARD_RECORD } from "@/core/challenge/types";
import { useCreateCertification } from "@/hooks/agent-query/use-create-certification";
import { ApiRequestError } from "@/util/error-utils";

const {
  createCertification,
  getCertifiableRaces,
  showActionToast,
  dismissActionToast,
  trackEvent,
} = vi.hoisted(() => ({
  createCertification: vi.fn(),
  getCertifiableRaces: vi.fn(),
  showActionToast: vi.fn(),
  dismissActionToast: vi.fn(),
  trackEvent: vi.fn(),
}));

vi.mock("next-intl", () => ({ useTranslations: () => (key: string) => key }));
vi.mock("@/lib/agent/wrapper/challenge/challenge-agent", () => ({
  ChallengeAgent: { createCertification, getCertifiableRaces },
}));
vi.mock("@/util/analytics-util", () => ({ trackEvent }));
vi.mock("@/components/ui/action-toast", () => ({
  showActionToast,
  dismissActionToast,
}));

const RACE = {
  raceId: 1,
  name: "대회",
  startAt: "2026-11-15T09:00:00",
  myCertificationCount: 2,
  requiredCount: 3,
  weekAchievedByMe: false,
};

const SUCCESS = {
  data: { certificationId: 9, weekNumber: 6, races: [RACE] },
};

const networkError = () => new TypeError("Failed to fetch");

const conflictError = () =>
  new ApiRequestError({
    message: "오늘 이미 인증한 챌린지가 있어요.",
    status: 409,
    statusText: "Conflict",
    errorMessage: "오늘 이미 인증한 챌린지가 있어요.",
  });

const certifiableRaces = (certifiedTodayByMe: boolean[]) => ({
  data: [
    {
      weekNumber: 6,
      missionTitle: "미션",
      races: certifiedTodayByMe.map((certified, index) => ({
        ...RACE,
        raceId: index + 1,
        certifiedTodayByMe: certified,
      })),
    },
  ],
});

const renderCertification = async (raceIds = [1]) => {
  const view = renderHook(() => useCreateCertification(7));

  await act(async () => {
    await view.result.current.formik.setValues({
      raceIds,
      distanceKm: "5.20",
      duration: "00:29:48",
      image: null,
      draft: {
        template: "BASIC",
        colorIndex: 1,
        record: DEFAULT_CARD_RECORD,
        stickers: [],
      },
    });
  });

  const submit = () =>
    act(async () => {
      await view.result.current.formik.submitForm();
    });

  return { ...view, submit };
};

describe("useCreateCertification", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.spyOn(console, "error").mockImplementation(() => {});
  });

  it("성공하면 결과를 돌려준다", async () => {
    createCertification.mockResolvedValue(SUCCESS);
    const { result, submit } = await renderCertification();

    await submit();

    expect(createCertification).toHaveBeenCalledWith({
      raceIds: [1],
      distanceKm: 5.2,
      durationSeconds: 1788,
      card: { template: "BASIC", colorIndex: 1, record: null, stickers: [] },
      image: null,
    });
    expect(result.current.result).toEqual(SUCCESS.data);
    expect(result.current.hasFailed).toBe(false);
    expect(trackEvent).toHaveBeenCalledWith("certify_success", {
      event_ids: "1",
      week_no: 6,
      weekly_count: "2/3",
    });
  });

  it("네트워크 실패면 안내하고 카드를 유지한다", async () => {
    createCertification.mockRejectedValue(networkError());
    const { result, submit } = await renderCertification();

    await submit();

    expect(showActionToast).toHaveBeenCalledWith({
      tone: "error",
      title: "submitFailedTitle",
      description: "submitFailedNetwork",
    });
    expect(result.current.result).toBeNull();
    expect(result.current.hasFailed).toBe(true);
    expect(result.current.formik.values.draft.template).toBe("BASIC");
    expect(trackEvent).toHaveBeenCalledWith("certify_fail", {
      fail_reason: "network",
    });
  });

  it("네트워크 실패 없이 받은 409 는 서버 문구 대신 고정 문구로 실패 처리한다", async () => {
    createCertification.mockRejectedValue(conflictError());
    const { result, submit } = await renderCertification();

    await submit();

    expect(getCertifiableRaces).not.toHaveBeenCalled();
    expect(showActionToast).toHaveBeenCalledWith({
      tone: "error",
      title: "submitFailedTitle",
      description: "submitFailedConflict",
    });
    expect(result.current.result).toBeNull();
    expect(result.current.hasFailed).toBe(true);
    expect(result.current.formik.values.draft.template).toBe("BASIC");
  });

  it("그 밖의 서버 실패는 서버 문구 대신 공통 문구를 띄우고 원인은 콘솔에 남긴다", async () => {
    const error = new ApiRequestError({
      message: "인증할 수 있는 기간이 아닌 챌린지가 있어요.",
      status: 400,
      statusText: "Bad Request",
      errorMessage: "인증할 수 있는 기간이 아닌 챌린지가 있어요.",
    });
    createCertification.mockRejectedValue(error);
    const { result, submit } = await renderCertification();

    await submit();

    expect(showActionToast).toHaveBeenCalledWith({
      tone: "error",
      title: "submitFailedTitle",
      description: "unexpected",
    });
    expect(console.error).toHaveBeenCalledWith(error);
    expect(result.current.hasFailed).toBe(true);
  });

  it("응답 봉투에 error 가 오면 서버 문구 대신 공통 문구를 띄운다", async () => {
    const error = { errorCode: "E004", errorMessage: "서버 문구" };
    createCertification.mockResolvedValue({ error });
    const { result, submit } = await renderCertification();

    await submit();

    expect(showActionToast).toHaveBeenCalledWith({
      tone: "error",
      title: "submitFailedTitle",
      description: "unexpected",
    });
    expect(console.error).toHaveBeenCalledWith(error);
    expect(result.current.hasFailed).toBe(true);
  });

  it("네트워크 실패 후 409 이고 모두 오늘 인증했으면 완료로 본다", async () => {
    createCertification
      .mockRejectedValueOnce(networkError())
      .mockRejectedValueOnce(conflictError());
    getCertifiableRaces.mockResolvedValue(
      certifiableRaces([true, true, false]),
    );
    const { result, submit } = await renderCertification([1, 2]);

    await submit();
    await submit();

    expect(getCertifiableRaces).toHaveBeenCalledWith({ includeRaceId: 7 });
    expect(result.current.result?.weekNumber).toBe(6);
    expect(result.current.result?.races.map(race => race.raceId)).toEqual([
      1, 2,
    ]);
    expect(result.current.hasFailed).toBe(false);
  });

  it("네트워크 실패 후 409 여도 인증되지 않은 대회가 있으면 실패다", async () => {
    createCertification
      .mockRejectedValueOnce(networkError())
      .mockRejectedValueOnce(conflictError());
    getCertifiableRaces.mockResolvedValue(certifiableRaces([true, false]));
    const { result, submit } = await renderCertification([1, 2]);

    await submit();
    await submit();

    expect(result.current.result).toBeNull();
    expect(result.current.hasFailed).toBe(true);
    expect(showActionToast).toHaveBeenLastCalledWith({
      tone: "error",
      title: "submitFailedTitle",
      description: "submitFailedConflict",
    });
  });

  it("복구 확인이 실패해도 실패로 처리한다", async () => {
    createCertification
      .mockRejectedValueOnce(networkError())
      .mockRejectedValueOnce(conflictError());
    getCertifiableRaces.mockRejectedValue(networkError());
    const { result, submit } = await renderCertification();

    await submit();
    await submit();

    expect(result.current.result).toBeNull();
    expect(result.current.hasFailed).toBe(true);
  });

  it("재시도에 성공하면 실패 상태를 지운다", async () => {
    createCertification
      .mockRejectedValueOnce(networkError())
      .mockResolvedValueOnce(SUCCESS);
    const { result, submit } = await renderCertification();

    await submit();
    await submit();

    expect(result.current.result).toEqual(SUCCESS.data);
    expect(result.current.hasFailed).toBe(false);
  });

  it("재시도하면 앞선 실패 토스트를 지운다", async () => {
    // 성공한 완료 화면에 실패 토스트가 남으면 안 된다
    showActionToast.mockReturnValue("failure-toast");
    createCertification
      .mockRejectedValueOnce(networkError())
      .mockResolvedValueOnce(SUCCESS);
    const { submit } = await renderCertification();

    await submit();
    expect(dismissActionToast).not.toHaveBeenCalled();

    await submit();
    expect(dismissActionToast).toHaveBeenCalledWith("failure-toast");
  });

  it("거리는 서버 상한인 1000km 까지 받는다", async () => {
    const { result } = await renderCertification();
    const { values, validateForm } = result.current.formik;

    await expect(
      validateForm({ ...values, distanceKm: "1000" }),
    ).resolves.not.toHaveProperty("distanceKm");
    await expect(
      validateForm({ ...values, distanceKm: "1000.01" }),
    ).resolves.toHaveProperty("distanceKm", "distanceInvalid");
  });

  it("전송 중 다시 불러도 한 번만 보낸다", async () => {
    let resolve: (value: typeof SUCCESS) => void = () => {};
    createCertification.mockReturnValue(
      new Promise(resolver => {
        resolve = resolver;
      }),
    );
    const { result } = await renderCertification();

    await act(async () => {
      const first = result.current.formik.submitForm();
      const second = result.current.formik.submitForm();
      await new Promise(done => setTimeout(done));
      resolve(SUCCESS);
      await Promise.all([first, second]);
    });

    expect(createCertification).toHaveBeenCalledOnce();
    expect(result.current.result).toEqual(SUCCESS.data);
  });
});
