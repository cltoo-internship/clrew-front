import "./globals.css";

import { Suspense } from "react";

import { ReactQueryDevtools } from "@tanstack/react-query-devtools";
import { NextIntlClientProvider } from "next-intl";
import { getLocale, getMessages, getTranslations } from "next-intl/server";
import { Toaster as SonnerToaster } from "sonner";

import GlobalErrorListener from "@/components/global-error-listener";
import { Loading } from "@/components/loading";
import { Toaster } from "@/components/toaster";
import QueryProvider from "@/providers/query-provider";
import RecoilProvider from "@/providers/recoil-provider";

import type { Metadata, Viewport } from "next";

const baseUrl = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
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
    <html lang={locale}>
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
