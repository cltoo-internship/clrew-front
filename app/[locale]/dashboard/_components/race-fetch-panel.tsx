"use client";

import { Button } from "@/components/ui/button";
import { Text } from "@/components/ui/textual";
import { useFetchAndSaveRaces } from "@/hooks/agent-query/use-fetch-and-save-races";
import { formatNumberWithCommasSafely } from "@/util/value-util";

// 클투(cltoo) 대회를 가져와 저장한다. 관리자가 고친 대회는 덮어쓰지 않는다
export const RaceFetchPanel = ({ onFetched }: { onFetched?: () => void }) => {
  const { isFetching, result, fetchAndSaveRaces } =
    useFetchAndSaveRaces(onFetched);

  return (
    <section className="flex flex-col items-end gap-1.5">
      <Button
        variant="ink"
        size="sm"
        fontSize="14_bold"
        disabled={isFetching}
        onClick={fetchAndSaveRaces}
      >
        {isFetching ? "가져오는 중…" : "클투 대회 가져오기"}
      </Button>
      <Text size="12_normal_150%" className="text-right text-gray-500">
        {result
          ? `가져온 대회 ${formatNumberWithCommasSafely(
              result.fetchedCount,
            )}건 · 저장 실패 ${formatNumberWithCommasSafely(
              result.failedCount,
            )}건`
          : "새 대회는 추가하고, 직접 고친 대회는 그대로 둬요."}
      </Text>
    </section>
  );
};
