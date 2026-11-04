import { useCallback, useEffect, useState } from "react";

import { CheerEmoji } from "@/core/challenge/enums";
import { Certification } from "@/core/challenge/legacy-types";
import { useMyProfile } from "@/hooks/agent-query/use-my-profile";
import { ChallengeMockAgent } from "@/lib/mock/mock-challenge-agent";
import { handleApiErrorToast } from "@/util/error-utils";

const CERTIFICATION_PAGE_SIZE = 30;

const toggleReactionLocally = (
  certification: Certification,
  emoji: CheerEmoji,
): Certification => {
  const existing = certification.reactions.find(r => r.emoji === emoji);
  if (!existing) {
    return {
      ...certification,
      reactions: [
        ...certification.reactions,
        { emoji, count: 1, reactedByMe: true },
      ],
    };
  }
  const delta = existing.reactedByMe ? -1 : 1;
  return {
    ...certification,
    reactions: certification.reactions
      .map(r =>
        r.emoji === emoji
          ? { ...r, count: r.count + delta, reactedByMe: !r.reactedByMe }
          : r,
      )
      .filter(r => r.count > 0),
  };
};

export function useCertifications(raceId: number) {
  const { sessionKey } = useMyProfile();
  const [certifications, setCertifications] = useState<Certification[]>([]);
  const [totalCount, setTotalCount] = useState(0);
  const [isLoading, setIsLoading] = useState(true);

  const fetchCertifications = useCallback(async () => {
    try {
      setIsLoading(true);
      const response = await ChallengeMockAgent.getCertifications(raceId, {
        page: 0,
        size: CERTIFICATION_PAGE_SIZE,
      });

      if (response.data) {
        setCertifications(response.data.content);
        setTotalCount(response.data.totalElements);
      }

      if (response.error) {
        handleApiErrorToast(response.error);
      }
    } catch (error) {
      handleApiErrorToast(error);
    } finally {
      setIsLoading(false);
    }
  }, [raceId]);

  useEffect(() => {
    if (sessionKey) fetchCertifications();
  }, [sessionKey, fetchCertifications]);

  const toggleReaction = async (certificationId: number, emoji: CheerEmoji) => {
    const target = certifications.find(c => c.id === certificationId);
    if (!target) return;
    const reacted = target.reactions.some(
      r => r.emoji === emoji && r.reactedByMe,
    );

    try {
      const response = reacted
        ? await ChallengeMockAgent.removeReaction(certificationId, emoji)
        : await ChallengeMockAgent.addReaction(certificationId, emoji);

      if (response.statusFlag) {
        setCertifications(prev =>
          prev.map(c =>
            c.id === certificationId ? toggleReactionLocally(c, emoji) : c,
          ),
        );
      }

      if (response.error) {
        handleApiErrorToast(response.error);
      }
    } catch (error) {
      handleApiErrorToast(error);
    }
  };

  return { certifications, totalCount, isLoading, toggleReaction };
}
