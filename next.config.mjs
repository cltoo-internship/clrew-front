import createNextIntlPlugin from "next-intl/plugin";

const withNextIntl = createNextIntlPlugin("./localization/i18n.ts");

/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: false,
  images: {
    // <img /> 를 쓰므로 next/image 도메인 허용 목록은 비워 둔다. next/image 를 쓰게 되면 여기에 호스트를 추가한다.
    remotePatterns: [],
  },
  experimental: {
    largePageDataBytes: 800 * 1000,
    staleTimes: {
      dynamic: 30,
    },
    serverActions: {
      // 서버 액션을 호출하는 프론트 origin. 배포 도메인이 생기면 추가한다.
      allowedOrigins: ["localhost:3000", "localhost:3001"],
    },
  },
};

export default withNextIntl(nextConfig);
