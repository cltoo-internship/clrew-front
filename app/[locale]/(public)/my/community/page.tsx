"use client";

import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useTranslations } from "next-intl";

import { MyPostRow } from "@/app/[locale]/(public)/my/_components/my-post-row";
import { NavBar } from "@/components/layout/nav-bar";
import { Loading } from "@/components/loading";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { UnderlineTabs } from "@/components/ui/underline-tabs";
import {
  MyCommunityActivityTab,
  MyCommunityActivityTabs,
} from "@/core/community/types";
import { useMyCommunityActivity } from "@/hooks/agent-query/use-my-community-activity";
import { useMyCommunityPosts } from "@/hooks/agent-query/use-my-community-posts";
import { useRequireLoginPage } from "@/hooks/use-require-login-page";

const toTab = (value: string | null): MyCommunityActivityTab =>
  value === "comments" ? "comments" : "posts";

const MyCommunityPage = () => {
  const t = useTranslations("MyCommunity");
  const router = useRouter();
  const pathname = usePathname();
  const tab = toTab(useSearchParams().get("tab"));
  const { isReady } = useRequireLoginPage();
  const { activity } = useMyCommunityActivity(isReady);
  const { posts, commentedPosts, isLoading } = useMyCommunityPosts(
    tab,
    isReady,
  );
  const rows = tab === "posts" ? posts : commentedPosts;
  const counts = {
    posts: activity?.postCount,
    comments: activity?.commentedPostCount,
  };

  return (
    <>
      <NavBar title={t("title")} />
      <UnderlineTabs<MyCommunityActivityTab>
        tabs={MyCommunityActivityTabs.map(value => ({
          value,
          label: t(`tab.${value}`, { count: counts[value] ?? "" }).trim(),
        }))}
        value={tab}
        size="sm"
        onChange={next =>
          router.replace(`${pathname}?tab=${next}`, { scroll: false })
        }
      />
      <main className="flex-1 px-5 pb-8">
        {!isReady || isLoading ? (
          <Loading className="py-20" />
        ) : rows.length === 0 ? (
          <EmptyState
            title={t(`empty.${tab}`)}
            action={
              <Button asChild variant="ink" size="sm" fontSize="14_bold">
                <Link href="/community">{t("browseCommunity")}</Link>
              </Button>
            }
          />
        ) : (
          <ul className="divide-y divide-gray-100 border-b border-gray-100 pt-1">
            {rows.map(post => (
              <li key={post.communityPostId}>
                <MyPostRow post={post} />
              </li>
            ))}
          </ul>
        )}
      </main>
    </>
  );
};

export default MyCommunityPage;
