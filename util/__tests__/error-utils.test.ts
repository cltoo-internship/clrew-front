import { beforeEach, describe, expect, it, vi } from "vitest";

import messages from "@/localization/messages/ko.json";
import { ApiRequestError, handleApiErrorToast } from "@/util/error-utils";

const { toast } = vi.hoisted(() => ({ toast: vi.fn() }));

vi.mock("@/hooks/use-toast", () => ({ toast }));

const SERVER_MESSAGE = "이메일 또는 비밀번호가 올바르지 않습니다.";
const SERVER_FIELD_MESSAGE = "형식이 올바르지 않습니다.";
const LOGIN_FAILED = "이메일 또는 비밀번호를 확인해 주세요";

const apiError = (status: number) =>
  new ApiRequestError({
    message: SERVER_MESSAGE,
    status,
    statusText: "Error",
    errorMessage: SERVER_MESSAGE,
    errorMessages: { email: SERVER_FIELD_MESSAGE },
  });

const toastTitles = () =>
  toast.mock.calls.map(([options]: [{ title: string }]) => options.title);

describe("handleApiErrorToast", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.spyOn(console, "error").mockImplementation(() => {});
  });

  it("서버 문구와 필드별 문구 대신 공통 고정 문구를 띄운다", () => {
    handleApiErrorToast(apiError(400));

    expect(toastTitles()).toEqual([messages.ApiError.unexpected]);
  });

  it("실패 원인은 콘솔에만 남긴다", () => {
    const error = apiError(500);

    handleApiErrorToast(error);

    expect(console.error).toHaveBeenCalledWith(error);
  });

  it("서버 원문 message 만 있는 오류도 공통 고정 문구를 띄운다", () => {
    handleApiErrorToast(new Error("Internal Server Error"));

    expect(toastTitles()).toEqual([messages.ApiError.unexpected]);
  });

  it("네트워크 실패는 원문 대신 네트워크 안내 문구를 띄운다", () => {
    handleApiErrorToast(new TypeError("Failed to fetch"));

    expect(toastTitles()).toEqual([messages.ApiError.network]);
  });

  it("상태 코드별 문구를 받으면 그 상태에서는 그 문구를 띄운다", () => {
    handleApiErrorToast(apiError(400), { 400: LOGIN_FAILED });

    expect(toastTitles()).toEqual([LOGIN_FAILED]);
  });

  it("상태 코드별 문구에 없는 상태는 공통 고정 문구를 띄운다", () => {
    handleApiErrorToast(apiError(500), { 400: LOGIN_FAILED });

    expect(toastTitles()).toEqual([messages.ApiError.unexpected]);
  });

  it("401 은 토스트를 띄우지 않는다", () => {
    handleApiErrorToast(apiError(401));

    expect(toast).not.toHaveBeenCalled();
  });
});
