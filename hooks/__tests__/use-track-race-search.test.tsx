import { renderHook } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { useTrackRaceSearch } from "@/hooks/use-track-race-search";

const { trackEvent } = vi.hoisted(() => ({ trackEvent: vi.fn() }));

vi.mock("@/util/analytics-util", () => ({ trackEvent }));

const render = () =>
  renderHook(props => useTrackRaceSearch(props), {
    initialProps: {
      query: "",
      sort: "RECOMMENDED",
      resultCount: 30,
      isLoading: false,
    },
  });

describe("useTrackRaceSearch", () => {
  beforeEach(() => {
    trackEvent.mockReset();
  });

  it("검색어가 바뀐 직후의 이전 결과로는 보내지 않고, 새 결과를 받으면 한 번 보낸다", () => {
    const { rerender } = render();

    rerender({ query: "서울", sort: "RECOMMENDED", resultCount: 30, isLoading: false });
    expect(trackEvent).not.toHaveBeenCalled();

    rerender({ query: "서울", sort: "RECOMMENDED", resultCount: 30, isLoading: true });
    rerender({ query: "서울", sort: "RECOMMENDED", resultCount: 4, isLoading: false });
    rerender({ query: "서울", sort: "RECOMMENDED", resultCount: 4, isLoading: false });

    expect(trackEvent).toHaveBeenCalledTimes(1);
    expect(trackEvent).toHaveBeenCalledWith("search_submit", {
      query: "서울",
      result_count: 4,
      sort: "RECOMMENDED",
    });
  });

  it("결과가 없으면 search_no_result 도 보낸다", () => {
    const { rerender } = render();

    rerender({ query: "없는대회", sort: "LATEST", resultCount: 30, isLoading: true });
    rerender({ query: "없는대회", sort: "LATEST", resultCount: 0, isLoading: false });

    expect(trackEvent).toHaveBeenCalledWith("search_no_result", {
      query: "없는대회",
      sort: "LATEST",
    });
  });

  it("검색어 없이 정렬만 바꾸면 보내지 않는다", () => {
    const { rerender } = render();

    rerender({ query: "", sort: "LATEST", resultCount: 30, isLoading: true });
    rerender({ query: "", sort: "LATEST", resultCount: 20, isLoading: false });

    expect(trackEvent).not.toHaveBeenCalled();
  });
});
