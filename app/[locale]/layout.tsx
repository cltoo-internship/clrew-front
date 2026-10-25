import "./globals.css";

import { Suspense } from "react";

import { ReactQueryDevtools } from "@tanstack/react-query-devtools";
import { NextIntlClientProvider } from "next-intl";
import { getLocale } from "next-intl/server";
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

const siteMetadata = {
  title: "clrew-front",
  description: "Next.js 14 + Tailwind + next-intl 기반 clrew 프론트",
};

export async function generateMetadata(): Promise<Metadata> {
  return {
    metadataBase: new URL(baseUrl),
    title: siteMetadata.title,
    description: siteMetadata.description,
    openGraph: {
      type: "website",
      siteName: siteMetadata.title,
      title: siteMetadata.title,
      description: siteMetadata.description,
      url: baseUrl,
    },
  };
}

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const locale = await getLocale();
  const messages = (await import(`../../localization/messages/${locale}.json`))
    .default;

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
          <SonnerToaster position="bottom-right" />
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
