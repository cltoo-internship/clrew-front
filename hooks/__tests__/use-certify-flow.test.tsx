import { act, renderHook } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { CertifyStep, useCertifyFlow } from "@/hooks/use-certify-flow";

// 브라우저 뒤로가기가 일으키는 이벤트를 흉내 낸다
const popStateTo = (certifyStep?: CertifyStep) =>
  act(() => {
    window.dispatchEvent(
      new PopStateEvent("popstate", {
        state: certifyStep ? { certifyStep } : null,
      }),
    );
  });

describe("useCertifyFlow", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("select 에서 시작하고 goTo 로 이동하며 history 에 쌓는다", () => {
    const pushState = vi.spyOn(window.history, "pushState");
    const { result } = renderHook(() => useCertifyFlow());

    expect(result.current.step).toBe("select");

    act(() => result.current.goTo("record"));

    expect(result.current.step).toBe("record");
    expect(pushState).toHaveBeenCalledWith({ certifyStep: "record" }, "");
  });

  it("goTo 로 이동한 단계를 GA4 이벤트로 보낸다", () => {
    const gtag = vi.fn();
    window.gtag = gtag;
    const { result } = renderHook(() => useCertifyFlow());

    act(() => result.current.goTo("record"));

    expect(gtag).toHaveBeenCalledWith(
      "event",
      "certify_step",
      expect.objectContaining({ step: "record" }),
    );
    delete window.gtag;
  });

  it("뒤로가기로 이전 단계에 돌아온다", () => {
    const { result } = renderHook(() => useCertifyFlow());

    act(() => result.current.goTo("record"));
    popStateTo("select");

    expect(result.current.step).toBe("select");
  });

  it("guard 가 false 면 단계를 유지하고 history 를 되돌린다", () => {
    const { result } = renderHook(() => useCertifyFlow());
    const guard = vi.fn(() => false);

    act(() => result.current.goTo("decorate"));
    act(() => result.current.setBackGuard(guard));

    const pushState = vi.spyOn(window.history, "pushState");
    popStateTo("card");

    expect(guard).toHaveBeenCalledOnce();
    expect(result.current.step).toBe("decorate");
    expect(pushState).toHaveBeenCalledWith({ certifyStep: "decorate" }, "");
  });

  it("guard 가 true 거나 해제되면 이동한다", () => {
    const { result } = renderHook(() => useCertifyFlow());

    act(() => result.current.goTo("decorate"));
    act(() => result.current.setBackGuard(() => true));
    popStateTo("card");

    expect(result.current.step).toBe("card");

    act(() => result.current.goTo("decorate"));
    act(() => result.current.setBackGuard(() => false));
    act(() => result.current.setBackGuard(null));
    popStateTo("card");

    expect(result.current.step).toBe("card");
  });

  it("인증 흐름 밖의 history 로 가면 단계를 건드리지 않는다", () => {
    const { result } = renderHook(() => useCertifyFlow());

    act(() => result.current.goTo("record"));
    popStateTo();

    expect(result.current.step).toBe("record");
  });

  it("언마운트하면 이벤트 구독을 해제한다", () => {
    const removeEventListener = vi.spyOn(window, "removeEventListener");
    const { unmount } = renderHook(() => useCertifyFlow());

    unmount();

    expect(removeEventListener).toHaveBeenCalledWith(
      "popstate",
      expect.any(Function),
    );
  });
});
