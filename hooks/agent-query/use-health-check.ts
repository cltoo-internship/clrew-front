import { useCallback, useState } from "react";

import { CommonAgent } from "@/lib/agent/wrapper/common/common-agent";
import { handleApiErrorToast } from "@/util/error-utils";

/*
 * API 호출 훅 작성 예시. 규칙:
 *   - try / catch / finally 유지, agent 가 이미 throw 하므로 catch 에서 다시 throw 하지 않는다
 *   - 실패는 handleApiErrorToast 로만 알린다
 *   - 훅 하나는 관심사 하나 (여기서는 "헬스체크 호출과 결과 상태")
 */
export function useHealthCheck() {
  const [message, setMessage] = useState<string | null>(null);
  const [isOk, setIsOk] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const checkHealth = useCallback(async () => {
    try {
      setIsLoading(true);
      const response = await CommonAgent.getHealth();

      setIsOk(response.statusFlag);
      setMessage(response.message ?? null);
    } catch (error) {
      setIsOk(false);
      setMessage(error instanceof Error ? error.message : String(error));
      handleApiErrorToast(error);
    } finally {
      setIsLoading(false);
    }
  }, []);

  return { message, isOk, isLoading, checkHealth };
}
