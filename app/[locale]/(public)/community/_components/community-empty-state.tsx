import Link from "next/link";
import { useTranslations } from "next-intl";

import { Button } from "@/components/ui/button";
import { cn } from "@/util/other-utils";

// guest: 비로그인(E5-3), empty: 관심 이벤트 없음(E5-4),
// noChallenge: 관심 이벤트는 있지만 진행 중인 챌린지가 없는 함께 달려요 탭(시안 없음, E5-4 모양에 문구만 다르게)
type CommunityEmptyKind = "guest" | "empty" | "noChallenge";

const COPY_KEYS = {
  guest: { title: "guestTitle", description: "guestDescription" },
  empty: { title: "emptyTitle", description: "emptyDescription" },
  noChallenge: {
    title: "noChallengeTitle",
    description: "noChallengeDescription",
  },
} as const;

const PILL_CLASS_NAME =
  "h-auto w-[220px] rounded-full py-3.5 text-[15px] font-bold leading-normal";

interface CommunityEmptyStateProps {
  kind: CommunityEmptyKind;
  // 비로그인(guest) [로그인하기]가 갈 로그인 화면 주소(돌아올 곳 포함)
  loginHref?: string;
}

// 두 탭이 같은 빈 상태를 쓴다(명세 E5-3·E5-4)
export const CommunityEmptyState = ({
  kind,
  loginHref,
}: CommunityEmptyStateProps) => {
  const t = useTranslations("CommunityHome");
  const { title, description } = COPY_KEYS[kind];

  return (
    <div className="flex flex-col items-center px-8 py-[60px] text-center">
      {/* 시안 770:364 클러니. 112px 칸 안에 시안과 같은 여백으로 둔다 */}
      <div className="relative size-28">
        <img
          src="/images/community/cloony.svg"
          alt=""
          className="absolute left-[8.85%] top-[15.4%] w-[82.72%] max-w-none"
        />
      </div>
      <p className="mt-5 text-title-bold-18 leading-normal">{t(title)}</p>
      <p className="mt-2 whitespace-pre-line text-body-regular-14 leading-normal text-[#6b6c66]">
        {t(description)}
      </p>
      {kind === "guest" && loginHref ? (
        <>
          <Button
            asChild
            variant="ink"
            size={null}
            fontSize={null}
            className={cn("mt-7", PILL_CLASS_NAME)}
          >
            <Link href={loginHref}>{t("login")}</Link>
          </Button>
          <Link
            href="/"
            className="mt-3.5 text-label-medium-13 leading-normal text-[#6b6c66] underline"
          >
            {t("browseEvents")}
          </Link>
        </>
      ) : (
        <Button
          asChild
          variant="ink"
          size={null}
          fontSize={null}
          className={cn("mt-7", PILL_CLASS_NAME)}
        >
          <Link href="/">{t("browseEvents")}</Link>
        </Button>
      )}
    </div>
  );
};
