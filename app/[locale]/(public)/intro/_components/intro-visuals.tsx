import { useTranslations } from "next-intl";

// O2~O4 소개 비주얼. 실제 데이터와 연결하지 않는 고정 예시다 (기능명세서 O2~O4)
const CARD_SHADOW = "shadow-[0px_6px_20px_0px_rgba(0,0,0,0.08)]";

export const RaceSearchVisual = () => {
  const t = useTranslations("Intro.raceSearchVisual");
  return (
    <div className="relative mx-auto h-[250px] w-[326px]">
      <img
        src="/images/intro/lime-circle.svg"
        alt=""
        width={190}
        height={190}
        className="absolute left-[130px] top-[10px]"
      />
      <div
        className={`absolute left-10 top-0 flex h-10 w-[220px] items-center gap-3 rounded-full bg-white px-4 ${CARD_SHADOW}`}
      >
        <img
          src="/images/intro/search-ring.svg"
          alt=""
          width={14}
          height={14}
        />
        <span className="text-label-medium-14 text-gray-500">{t("query")}</span>
      </div>
      <div className="absolute left-[42px] top-[63px] h-[92px] w-[260px] rotate-[5deg] rounded-16 border border-gray-100 bg-white p-[15px]">
        <span className="rounded-6 bg-gray-100 px-2 py-0.5 text-[12px] font-bold text-gray-700">
          D-5
        </span>
        <p className="mt-2 text-[15px] font-bold leading-[1.5] text-gray-400">
          {t("backRaceName")}
        </p>
      </div>
      <div
        className={`absolute left-3.5 top-[136px] h-[104px] w-[298px] rounded-16 bg-white p-4 ${CARD_SHADOW}`}
      >
        <div className="flex items-center justify-between">
          <span className="rounded-6 bg-gray-950 px-2 py-0.5 text-[12px] font-bold text-brand-500">
            D-19
          </span>
          <span className="rounded-6 bg-brand-100 px-2 py-0.5 text-[11px] font-bold text-gray-950">
            {t("status")}
          </span>
        </div>
        <p className="mt-1.5 text-[17px] font-bold leading-normal">
          {t("raceName")}
        </p>
        <p className="text-body-regular-12 text-gray-500">{t("raceMeta")}</p>
      </div>
    </div>
  );
};

const AVATARS = [
  { name: "수", className: "bg-brand-500" },
  { name: "도", className: "bg-white" },
  { name: "하", className: "bg-gray-200" },
];

export const ChallengeVisual = () => {
  const t = useTranslations("Intro.challengeVisual");
  return (
    <div className="relative mx-auto h-[250px] w-[326px]">
      <div className="absolute inset-x-0 top-[118px] h-[60px] rounded-[30px] bg-brand-500" />
      <div
        className={`absolute left-6 top-11 flex w-[278px] flex-col items-start gap-2 rounded-16 bg-black px-[18px] py-4 ${CARD_SHADOW}`}
      >
        <span className="rounded-[10px] bg-white/15 px-2 py-[3px] text-[11px] font-medium text-gray-200">
          {t("week")}
        </span>
        <p className="text-title-bold-18 text-brand-500">{t("mission")}</p>
        <div className="flex items-center gap-2.5">
          <span className="relative h-[22px] w-[66px] shrink-0">
            <img
              src="/images/intro/weekly-bolts.svg"
              alt=""
              width={74}
              height={30}
              className="absolute -left-1 -top-0.5 max-w-none"
            />
          </span>
          <span>
            <span className="block text-[14px] font-bold text-white">
              {t("progress")}
            </span>
            <span className="block text-caption-regular-11 text-gray-200">
              {t("remaining")}
            </span>
          </span>
        </div>
        <div className="h-px w-full bg-white/15" />
        <div className="flex items-center">
          {AVATARS.map(({ name, className }) => (
            <span
              key={name}
              className={`-mr-2 flex size-[26px] items-center justify-center rounded-full border-2 border-black text-[11px] font-bold text-black ${className}`}
            >
              {name}
            </span>
          ))}
          <span className="ml-[18px] text-caption-regular-11 text-gray-200">
            {t("runners")}
          </span>
        </div>
      </div>
    </div>
  );
};

export const CertificationCardVisual = () => {
  const t = useTranslations("Intro.cardVisual");
  return (
    <div className="relative mx-auto h-[250px] w-[326px]">
      <div className="absolute left-[184px] top-[-9px] size-[150px] -rotate-12 rounded-[28px] bg-brand-500" />
      <div className="absolute left-7 top-[50px] h-[214px] w-[206px] rotate-6 rounded-20 bg-gray-950 p-[18px]">
        <p className="text-[11px] font-bold leading-[1.5] text-brand-500">
          CLRUNNERS RUN
        </p>
        <p className="text-caption-regular-11 text-gray-300">{t("meta")}</p>
        <p className="mt-7 flex items-baseline gap-2 text-white">
          <span className="text-[46px] font-bold tabular-nums leading-[1.1]">
            5.20
          </span>
          <span className="text-title-bold-18 text-brand-500">km</span>
        </p>
        <p className="mt-2 text-label-medium-13 tabular-nums text-gray-200">
          00:29:48 · 5&apos;44&quot;/km
        </p>
        <span className="mt-3 inline-block rounded-full bg-brand-500 px-3 py-[3px] text-[12px] font-bold text-gray-950">
          {t("badge")}
        </span>
      </div>
      <span
        className={`absolute left-[212px] top-[196px] rounded-full bg-white px-[9px] py-1 text-[13px] font-bold leading-normal ${CARD_SHADOW}`}
      >
        {t("cheer")} 🔥
      </span>
    </div>
  );
};
