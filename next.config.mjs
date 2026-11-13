import createNextIntlPlugin from "next-intl/plugin";

const withNextIntl = createNextIntlPlugin("./localization/i18n.ts");

/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: false,
  images: {
    // <img /> 를 쓰므로 next/image 도메인 허용 목록은 비워 둔다. next/image 를 쓰게 되면 여기에 호스트를 추가한다.
    remotePatterns: [],
  },
  // API_PROXY_TARGET 이 있으면 /api/v1 을 백엔드로, MEDIA_PROXY_TARGET 이 있으면 /media-proxy 를 로컬 S3 로 넘긴다 (로컬·ngrok).
  // 운영은 비워 두고 로드밸런서가 라우팅한다.
  async rewrites() {
    const apiTarget = process.env.API_PROXY_TARGET;
    const mediaTarget = process.env.MEDIA_PROXY_TARGET;
    return [
      ...(apiTarget
        ? [
            {
              source: "/api/v1/:path*",
              destination: `${apiTarget}/api/v1/:path*`,
            },
          ]
        : []),
      ...(mediaTarget
        ? [
            {
              source: "/media-proxy/:path*",
              destination: `${mediaTarget}/:path*`,
            },
          ]
        : []),
    ];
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
