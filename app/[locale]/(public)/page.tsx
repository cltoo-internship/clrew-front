"use client";

import { useTranslations } from "next-intl";

import { Button } from "@/components/ui/button";
import { Text } from "@/components/ui/textual";
import { useHealthCheck } from "@/hooks/agent-query/use-health-check";

/*
 * 홈. 페이지 컴포넌트는 훅 호출 + 렌더링만 남기고, API 호출/상태 전이는 hooks/ 아래 훅으로 뺀다.
 * (여기서는 useHealthCheck 가 CommonAgent.getHealth 를 try/catch/finally 패턴으로 호출한다)
 */
const HomePage = () => {
  const t = useTranslations("Home");
  const { message, isLoading, isOk, checkHealth } = useHealthCheck();

  return (
    <section className="flex w-full max-w-[var(--dashboard-max-width)] flex-col items-center gap-6 px-4 py-16">
      <Text as="h1" size="30_bold">
        {t("title")}
      </Text>
      <Text size="16_normal" className="max-w-[600px] text-center text-gray-600">
        {t("description")}
      </Text>

      <div className="flex flex-col items-center gap-3">
        <Button variant="primary" onClick={checkHealth} disabled={isLoading}>
          {t("checkHealth")}
        </Button>
        {message && (
          <Text
            size="14_medium"
            className={isOk ? "text-green-700" : "text-red-500"}
          >
            {isOk ? t("healthOk") : t("healthFail")} · {message}
          </Text>
        )}
      </div>
    </section>
  );
};

export default HomePage;
