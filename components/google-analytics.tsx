import Script from "next/script";

const GA_ID = process.env.NEXT_PUBLIC_GA_ID;

// SPA 라우트 이동은 GA4 향상된 측정(브라우저 기록 이벤트 기반 페이지 변경)이 page_view 로 잡는다
const GoogleAnalytics = () => {
  if (!GA_ID) return null;

  return (
    <>
      <Script
        src={`https://www.googletagmanager.com/gtag/js?id=${GA_ID}`}
        strategy="afterInteractive"
      />
      <Script id="google-analytics" strategy="afterInteractive">
        {`
          window.dataLayer = window.dataLayer || [];
          function gtag(){dataLayer.push(arguments);}
          gtag('js', new Date());
          gtag('config', '${GA_ID}');
        `}
      </Script>
    </>
  );
};

export default GoogleAnalytics;
