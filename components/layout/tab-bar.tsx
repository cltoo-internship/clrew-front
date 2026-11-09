import { Home, MessageSquare, UserRound } from "lucide-react";
import Link from "next/link";
import { useTranslations } from "next-intl";

import { cn } from "@/util/other-utils";

type TabBarItem = "home" | "community" | "my";

// 커뮤니티 탭은 관심 이벤트의 정보 나눠요 / 함께 달려요를 모아 보는 화면(E5)으로 보낸다
const TABS = [
  { value: "home", href: "/", icon: Home },
  { value: "community", href: "/community", icon: MessageSquare },
  { value: "my", href: "/my", icon: UserRound },
] as const;

interface TabBarProps {
  active: TabBarItem;
  // 탭 위에 한 줄을 차지하는 버튼(예: 글쓰기)
  action?: React.ReactNode;
  // 탭 위 오른쪽에 떠 있는 버튼(예: 챌린지 인증 FAB). 뒤 내용이 비쳐 보이도록 자리를 차지하지 않는다
  floatingAction?: React.ReactNode;
}

export const TabBar = ({ active, action, floatingAction }: TabBarProps) => {
  const t = useTranslations("TabBar");
  return (
    <div className="sticky bottom-0 z-20 bg-white">
      {floatingAction && (
        <div className="absolute bottom-full right-5 mb-[26px]">
          {floatingAction}
        </div>
      )}
      {action && <div className="px-5 pb-3 pt-2">{action}</div>}
      <nav className="grid grid-cols-3 border-t border-gray-100 pb-[env(safe-area-inset-bottom)]">
        {TABS.map(({ value, href, icon: Icon }) => (
          <Link
            key={value}
            href={href}
            aria-current={active === value ? "page" : undefined}
            className={cn(
              "flex h-14 flex-col items-center justify-center gap-0.5 text-caption-semibold-11",
              active === value ? "text-gray-950" : "text-gray-400",
            )}
          >
            <Icon size={22} strokeWidth={active === value ? 2.2 : 1.8} />
            {t(value)}
          </Link>
        ))}
      </nav>
    </div>
  );
};
