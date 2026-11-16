import { Fragment } from "react";

import { CommunityChallengeGroup } from "@/app/[locale]/(public)/community/_components/community-challenge-group";
import { Loading } from "@/components/loading";
import { RaceChallengeListItem } from "@/core/challenge/types";
import { CommunityScope } from "@/core/community/types";

// 대시보드와 피드 사이 8px 회색 띠
const SectionGap = () => (
  <div aria-hidden="true" className="h-2 bg-[#f2f3ef]" />
);

interface CommunityRunListProps {
  scope: CommunityScope;
  raceChallenges: RaceChallengeListItem[] | null;
}

// 함께 달려요(E5-2''). 서버가 참여 중 → 미참여 → 종료 순으로 준다. 종료된 이벤트는 이번 주 챌린지가 없어 그리지 않는다
export const CommunityRunList = ({
  scope,
  raceChallenges,
}: CommunityRunListProps) => {
  if (raceChallenges === null) return <Loading className="flex-1" />;

  // BOOKMARKED 는 함께 달려요에서 "참여중인 챌린지"(인증한 적 있는 대회)다
  const isInScope = (raceId: number, participating: boolean) =>
    scope.kind === "ALL" ||
    (scope.kind === "BOOKMARKED" && participating) ||
    (scope.kind === "RACE" && raceId === scope.raceId);

  const rows = raceChallenges.flatMap(
    ({ currentWeek, participating, ...race }) =>
      currentWeek && isInScope(race.raceId, participating)
        ? [{ group: { ...race, currentWeek }, participating }]
        : [],
  );

  return (
    <>
      {rows.map(({ group, participating }, index) => (
        <Fragment key={group.raceId}>
          {index > 0 && <SectionGap />}
          <CommunityChallengeGroup
            group={group}
            participating={participating}
          />
        </Fragment>
      ))}
    </>
  );
};
