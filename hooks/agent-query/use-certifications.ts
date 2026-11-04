import { useCallback, useEffect, useRef, useState } from "react";

import { CheerEmoji } from "@/core/challenge/enums";
import { Certification } from "@/core/challenge/types";
import { applyReactionToggle } from "@/core/challenge/utils";
import { useMyProfile } from "@/hooks/agent-query/use-my-profile";
import { ChallengeAgent } from "@/lib/agent/wrapper/challenge/challenge-agent";
import { handleApiErrorToast } from "@/util/error-utils";

const CERTIFICATION_PAGE_SIZE = 20;

// 새 인증이 올라오면 페이지가 밀려 같은 인증이 다음 페이지에 또 올 수 있다
const appendNewCertifications = (
  current: Certification[],
  next: Certification[],
) => {
  const currentIds = new Set(current.map(({ id }) => id));
  return [...current, ...next.filter(({ id }) => !currentIds.has(id))];
};

export function useCertifications(raceId: number) {
  const { myProfile, sessionKey } = useMyProfile();
  const [certifications, setCertifications] = useState<Certification[]>([]);
  const [totalCount, setTotalCount] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [hasMore, setHasMore] = useState(false);
  const nextPageRef = useRef(0);
  const isFetchingRef = useRef(false);
  const latestRequestRef = useRef(0);
  const pendingReactionsRef = useRef(new Set<string>());

  const fetchPage = useCallback(
    async (page: number) => {
      latestRequestRef.current += 1;
      const requestId = latestRequestRef.current;
      // 회원이 바뀌어 첫 페이지를 새로 받으면 앞선 요청의 응답은 버린다
      const isLatest = () => requestId === latestRequestRef.current;

      try {
        isFetchingRef.current = true;
        setIsLoading(true);
        const response = await ChallengeAgent.getCertifications(raceId, {
          page,
          size: CERTIFICATION_PAGE_SIZE,
        });
        if (!isLatest()) return;

        if (response.data) {
          const content = response.data.content ?? [];
          setCertifications(current =>
            page === 0 ? content : appendNewCertifications(current, content),
          );
          setTotalCount(response.data.totalElements ?? 0);
          setHasMore(response.data.last === false);
          nextPageRef.current = page + 1;
        }

        if (response.error) {
          handleApiErrorToast(response.error);
        }
      } catch (error) {
        if (isLatest()) handleApiErrorToast(error);
      } finally {
        if (isLatest()) {
          isFetchingRef.current = false;
          setIsLoading(false);
        }
      }
    },
    [raceId],
  );

  useEffect(() => {
    if (sessionKey) fetchPage(0);
  }, [sessionKey, fetchPage]);

  const loadMore = useCallback(async () => {
    if (!hasMore || isFetchingRef.current) return;
    await fetchPage(nextPageRef.current);
  }, [hasMore, fetchPage]);

  const toggleReaction = async (certificationId: number, emoji: CheerEmoji) => {
    const target = certifications.find(({ id }) => id === certificationId);
    const pendingKey = `${certificationId}:${emoji}`;
    if (!target || !myProfile || pendingReactionsRef.current.has(pendingKey)) {
      return;
    }

    const reacted = target.reactions.some(
      reaction => reaction.emoji === emoji && reaction.reactedByMe,
    );

    try {
      pendingReactionsRef.current.add(pendingKey);
      const response = reacted
        ? await ChallengeAgent.removeReaction(certificationId, emoji)
        : await ChallengeAgent.addReaction(certificationId, emoji);

      if (response.statusFlag) {
        setCertifications(current =>
          current.map(certification =>
            certification.id === certificationId
              ? applyReactionToggle(certification, emoji, myProfile.name)
              : certification,
          ),
        );
      }

      if (response.error) {
        handleApiErrorToast(response.error);
      }
    } catch (error) {
      handleApiErrorToast(error);
    } finally {
      pendingReactionsRef.current.delete(pendingKey);
    }
  };

  return {
    certifications,
    totalCount,
    isLoading,
    hasMore,
    loadMore,
    toggleReaction,
  };
}
