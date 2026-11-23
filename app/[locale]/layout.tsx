import "./globals.css";

import { Suspense } from "react";

import { ReactQueryDevtools } from "@tanstack/react-query-devtools";
import { Anton, Inter, Noto_Sans_KR, Space_Mono } from "next/font/google";
import { NextIntlClientProvider } from "next-intl";
import { getLocale, getMessages, getTranslations } from "next-intl/server";
import { Toaster as SonnerToaster } from "sonner";

import GlobalErrorListener from "@/components/global-error-listener";
import { Loading } from "@/components/loading";
import { Toaster } from "@/components/toaster";
import QueryProvider from "@/providers/query-provider";
import RecoilProvider from "@/providers/recoil-provider";

import type { Metadata, Viewport } from "next";

// 인증카드 전용 폰트. 이미지로 저장할 때 포함되도록 같은 출처에서 제공하고, 다른 화면에서는 미리 받지 않는다
const cardMonoFont = Space_Mono({
  weight: "700",
  subsets: ["latin"],
  preload: false,
  variable: "--font-card-mono",
});
const cardNotoFont = Noto_Sans_KR({
  weight: ["700", "900"],
  subsets: ["latin"],
  preload: false,
  variable: "--font-card-noto",
});
const cardInterFont = Inter({
  weight: ["700", "900"],
  subsets: ["latin"],
  preload: false,
  variable: "--font-card-inter",
});
const cardAntonFont = Anton({
  weight: "400",
  subsets: ["latin"],
  preload: false,
  variable: "--font-card-anton",
});
const CARD_FONT_VARIABLES = [
  cardMonoFont.variable,
  cardNotoFont.variable,
  cardInterFont.variable,
  cardAntonFont.variable,
].join(" ");

const baseUrl = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";

// resizes-content: 키보드가 올라오면 레이아웃 높이가 줄어 하단 고정 버튼이 키보드 위로 올라온다 (Android Chrome, iOS Safari 는 미지원)
// viewportFit cover: 노치 · 둥근 모서리 · 홈 인디케이터 영역까지 화면을 쓰고, 가려지는 만큼은 env(safe-area-inset-*) 여백으로 비운다.
// 이 값이 없으면 env(safe-area-inset-*) 가 항상 0 이라 (public)/layout.tsx 의 좌우 여백과 하단 바의 pb-safe 가 동작하지 않는다
export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  interactiveWidget: "resizes-content",
  viewportFit: "cover",
};

const SITE_TITLE = "Together, CLRUNNERS!";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Metadata");
  const description = t("description");

  return {
    metadataBase: new URL(baseUrl),
    title: SITE_TITLE,
    description,
    openGraph: {
      type: "website",
      siteName: SITE_TITLE,
      title: SITE_TITLE,
      description,
      url: baseUrl,
    },
  };
}

const RootLayout = async ({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) => {
  const locale = await getLocale();
  const messages = await getMessages();

  return (
    <html lang={locale} className={CARD_FONT_VARIABLES}>
      <body>
        <NextIntlClientProvider locale={locale} messages={messages}>
          <QueryProvider>
            <GlobalErrorListener />
            <RecoilProvider>
              <Suspense fallback={<Loading className="h-dvh" />}>
                {children}
              </Suspense>
            </RecoilProvider>
            <ReactQueryDevtools initialIsOpen={false} />
          </QueryProvider>
          {/* 공통 토스트: 에러는 handleApiErrorToast → toast(), 그 외 간단 알림은 sonner */}
          <Toaster />
          <SonnerToaster position="bottom-center" />
        </NextIntlClientProvider>
      </body>
    </html>
  );
};

export default RootLayout;
