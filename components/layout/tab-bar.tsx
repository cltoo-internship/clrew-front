import { Home, MessageSquare, UserRound } from "lucide-react";
import Link from "next/link";
import { useTranslations } from "next-intl";

import { cn } from "@/util/other-utils";

// 커뮤니티 탭은 관심 이벤트의 정보 나눠요 / 함께 달려요를 모아 보는 화면(E5)으로 보낸다
const TABS = [
  { value: "home", href: "/", icon: Home },
  { value: "community", href: "/community", icon: MessageSquare },
  { value: "my", href: "/my", icon: UserRound },
] as const;

export type TabBarItem = (typeof TABS)[number]["value"];

// 이벤트 상세는 들어온 하단 탭을 활성으로 유지한다(772:42). 링크의 from 쿼리로 받고, 없거나 모르는 값이면 홈이다
export const parseTabBarItem = (value: string | null): TabBarItem =>
  TABS.find(tab => tab.value === value)?.value ?? "home";

interface TabBarProps {
  active: TabBarItem;
  // 탭 위 오른쪽에 떠 있는 버튼(예: 글쓰기·챌린지 인증 FAB). 뒤 내용이 비쳐 보이도록 자리를 차지하지 않는다.
  // 자리를 차지하지 않으니 마지막 콘텐츠가 가리지 않게 페이지 쪽에서 아래 여백을 둔다
  floatingAction?: React.ReactNode;
}

export const TabBar = ({ active, floatingAction }: TabBarProps) => {
  const t = useTranslations("TabBar");
  return (
    <div className="sticky bottom-0 z-20 bg-white">
      {floatingAction && (
        <div className="absolute bottom-full right-5 mb-[26px]">
          {floatingAction}
        </div>
      )}
      <nav className="grid grid-cols-3 border-t border-gray-100 px-1 pb-[env(safe-area-inset-bottom)] pt-1.5">
        {TABS.map(({ value, href, icon: Icon }) => (
          <Link
            key={value}
            href={href}
            aria-current={active === value ? "page" : undefined}
            className={cn(
              "flex h-[50px] flex-col items-center justify-center gap-0.5 text-[11px] font-medium leading-normal",
              active === value ? "text-gray-950" : "text-gray-500",
            )}
          >
            <Icon size={24} strokeWidth={active === value ? 2.2 : 1.8} />
            {t(value)}
          </Link>
        ))}
      </nav>
    </div>
  );
};
