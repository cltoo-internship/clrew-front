"use client";

import { Button } from "@/components/ui/button";
import { Text } from "@/components/ui/textual";
import { useFetchAndSaveRaces } from "@/hooks/agent-query/use-fetch-and-save-races";
import { formatNumberWithCommasSafely } from "@/util/value-util";

export const RaceFetchPanel = () => {
  const { isFetching, result, fetchAndSaveRaces } = useFetchAndSaveRaces();

  return (
    <section className="flex flex-col items-start gap-3">
      <Text size="14_normal_150%" className="text-gray-500">
        클투(cltoo)에 등록된 대회를 가져와 저장해요. 이미 있는 대회는 최신
        정보로 덮어써요.
      </Text>
      <Button
        variant="ink"
        size="sm"
        fontSize="14_bold"
        disabled={isFetching}
        onClick={fetchAndSaveRaces}
      >
        {isFetching ? "가져오는 중…" : "대회 가져오기"}
      </Button>
      {result && (
        <Text size="14_normal" className="tabular-nums text-gray-700">
          가져온 대회 {formatNumberWithCommasSafely(result.fetchedCount)}건 ·
          저장 실패 {formatNumberWithCommasSafely(result.failedCount)}건
        </Text>
      )}
    </section>
  );
};
