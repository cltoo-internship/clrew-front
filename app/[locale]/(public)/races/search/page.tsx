"use client";

import { useState } from "react";

import { Search, X } from "lucide-react";
import { useTranslations } from "next-intl";

import { BackButton } from "@/components/layout/nav-bar";
import { RaceRow } from "@/components/race/race-row";
import { EmptyState } from "@/components/ui/empty-state";
import { Text } from "@/components/ui/textual";
import { useRaces } from "@/hooks/agent-query/use-races";
import { useDebouncedValue } from "@/hooks/use-debounced-value";

const RaceSearchPage = () => {
  const t = useTranslations("RaceSearch");
  const tCommon = useTranslations("Common");
  const [keyword, setKeyword] = useState("");
  const debouncedKeyword = useDebouncedValue(keyword.trim());
  const { races, isLoading } = useRaces(
    { keyword: debouncedKeyword },
    !!debouncedKeyword,
  );

  return (
    <>
      <header className="sticky top-0 z-20 flex items-center gap-1 bg-white py-1.5 pl-1 pr-3">
        <BackButton />
        <label className="flex h-11 flex-1 items-center gap-2 rounded-8 bg-gray-25 px-3">
          <Search size={18} />
          <input
            autoFocus
            value={keyword}
            onChange={e => setKeyword(e.target.value)}
            aria-label={t("inputLabel")}
            placeholder={t("placeholder")}
            className="min-w-0 flex-1 bg-transparent text-body-regular-15 outline-none placeholder:text-gray-400"
          />
          {keyword && (
            <button
              type="button"
              aria-label={tCommon("clear")}
              onClick={() => setKeyword("")}
              className="grid text-gray-400"
            >
              <X size={16} strokeWidth={2.4} />
            </button>
          )}
        </label>
      </header>

      <main className="flex-1 px-5 pb-8 pt-2">
        {!debouncedKeyword ? (
          <EmptyState
            title={t("idleTitle")}
            description={t("idleDescription")}
          />
        ) : (
          <>
            <Text size="12_bold" className="mb-1 tabular-nums text-gray-500">
              {t("resultCount", {
                keyword: debouncedKeyword,
                count: races.length,
              })}
            </Text>
            {races.map(race => (
              <RaceRow key={race.id} race={race} />
            ))}
            {!isLoading && races.length === 0 && (
              <EmptyState
                title={t("emptyTitle")}
                description={t("emptyDescription")}
              />
            )}
          </>
        )}
      </main>
    </>
  );
};

export default RaceSearchPage;
