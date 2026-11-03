"use client";

import { useState } from "react";

import { RaceFetchPanel } from "@/app/[locale]/dashboard/_components/race-fetch-panel";
import { Text } from "@/components/ui/textual";
import { UnderlineTabs } from "@/components/ui/underline-tabs";

// 관리자 홈 탭. 관리 기능이 늘면 탭과 패널을 여기에 추가한다
const TABS = [{ value: "races", label: "대회" }] as const;

type DashboardTab = (typeof TABS)[number]["value"];

const DashboardHomePage = () => {
  const [tab, setTab] = useState<DashboardTab>("races");

  return (
    <div className="flex flex-col gap-6">
      <Text as="h1" size="24_bold">
        Dashboard
      </Text>
      <UnderlineTabs
        tabs={[...TABS]}
        value={tab}
        onChange={setTab}
        className="px-0"
      />
      {tab === "races" && <RaceFetchPanel />}
    </div>
  );
};

export default DashboardHomePage;
