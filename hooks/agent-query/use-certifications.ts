import { useCallback, useEffect, useRef, useState } from "react";

import { CheerEmoji } from "@/core/challenge/enums";
import { Certification } from "@/core/challenge/types";
import { applyReactionToggle } from "@/core/challenge/utils";
import { useMyProfile } from "@/hooks/agent-query/use-my-profile";
import { ChallengeAgent } from "@/lib/agent/wrapper/challenge/challenge-agent";
import { trackEvent } from "@/util/analytics-util";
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

const isReactedByMe = (certification: Certification, emoji: CheerEmoji) =>
  certification.reactions.some(
    reaction => reaction.emoji === emoji && reaction.reactedByMe,
  );

export function useCertifications(
  raceId: number,
  pageSize = CERTIFICATION_PAGE_SIZE,
) {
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
          size: pageSize,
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
    [raceId, pageSize],
  );

  useEffect(() => {
    if (sessionKey) fetchPage(0);
  }, [sessionKey, fetchPage]);

  const loadMore = useCallback(async () => {
    if (!hasMore || isFetchingRef.current) return;
    await fetchPage(nextPageRef.current);
  }, [hasMore, fetchPage]);

  // 누르는 즉시 이모지 수와 응원 인원을 바꾸고(낙관적 반영), 서버가 거절하면 되돌린다
  const toggleReaction = async (certificationId: number, emoji: CheerEmoji) => {
    const target = certifications.find(({ id }) => id === certificationId);
    const pendingKey = `${certificationId}:${emoji}`;
    if (!target || !myProfile || pendingReactionsRef.current.has(pendingKey)) {
      return;
    }

    const reacted = isReactedByMe(target, emoji);
    // 되돌릴 때 누르기 전 값으로 통째로 덮지 않고 지금 상태에 토글을 한 번 더 적용한다.
    // 1번 요청(FIRE)이 실패해 되돌리는 사이 같은 카드의 2번 요청(CLAP)이 이미 반영돼 있을 수 있어서다.
    // from 은 그사이 목록을 새로 받아 이 이모지 상태가 이미 달라졌으면 건드리지 않으려는 확인이다
    const toggleFrom = (from: boolean) =>
      setCertifications(current =>
        current.map(certification =>
          certification.id === certificationId &&
          isReactedByMe(certification, emoji) === from
            ? applyReactionToggle(certification, emoji, myProfile.name)
            : certification,
        ),
      );

    pendingReactionsRef.current.add(pendingKey);
    toggleFrom(reacted);

    try {
      const response = reacted
        ? await ChallengeAgent.removeReaction(certificationId, emoji)
        : await ChallengeAgent.addReaction(certificationId, emoji);

      if (response.statusFlag) {
        trackEvent("emoji_react", {
          card_id: certificationId,
          emoji,
          action: reacted ? "remove" : "add",
        });
      } else {
        toggleFrom(!reacted);
      }

      if (response.error) {
        handleApiErrorToast(response.error);
      }
    } catch (error) {
      toggleFrom(!reacted);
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
