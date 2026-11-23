import typography from "@tailwindcss/typography";
import defaultTheme from "tailwindcss/defaultTheme";
import animate from "tailwindcss-animate";

import type { Config } from "tailwindcss";

/*
 * 디자인 토큰은 여기와 app/[locale]/globals.css(CSS 변수) 두 곳에서 정의된다.
 * 규칙: 여기에 정의된 screens / colors / fontSize / borderRadius 토큰만 쓰고,
 *       없는 값은 rounded-[14px] 처럼 arbitrary value 로 쓴다. sm/md 같은 Tailwind 기본 screen 은 없다.
 */
const config = {
  darkMode: "selector",
  content: [
    "./pages/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
    "./app/**/*.{ts,tsx}",
    "./core/**/*.{ts,tsx}",
  ],
  prefix: "",
  theme: {
    screens: {
      mobile: "375px",
      tablet: "768px",
      container: "1000px",
      desktop: "1440px",
    },
    container: {
      center: true,
      padding: "2rem",
    },
    extend: {
      maxWidth: {
        app: "30rem",
      },
      spacing: {
        safe: "max(1.25rem, env(safe-area-inset-bottom))",
      },
      colors: {
        black: "hsl(var(--black))",
        "modal-bg": "hsl(var(--modal-bg))",
        white: "hsl(var(--white))",
        background: "hsl(var(--background))",
        foreground: "hsl(var(--foreground))",
        border: "hsl(var(--border))",
        input: "hsl(var(--input))",
        ring: "hsl(var(--ring))",
        primary: {
          DEFAULT: "hsl(var(--primary))",
          foreground: "hsl(var(--primary-foreground))",
        },
        secondary: {
          DEFAULT: "hsl(var(--secondary))",
          foreground: "hsl(var(--secondary-foreground))",
        },
        destructive: {
          DEFAULT: "hsl(var(--destructive))",
          foreground: "hsl(var(--destructive-foreground))",
        },
        muted: {
          DEFAULT: "hsl(var(--muted))",
          foreground: "hsl(var(--muted-foreground))",
        },
        accent: {
          DEFAULT: "hsl(var(--accent))",
          foreground: "hsl(var(--accent-foreground))",
        },
        popover: {
          DEFAULT: "hsl(var(--popover))",
          foreground: "hsl(var(--popover-foreground))",
        },
        card: {
          DEFAULT: "hsl(var(--card))",
          foreground: "hsl(var(--card-foreground))",
        },
        // Design System Colors (globals.css 의 --blue-50 ... 과 1:1)
        brand: {
          50: "hsl(var(--brand-50))",
          100: "hsl(var(--brand-100))",
          200: "hsl(var(--brand-200))",
          300: "hsl(var(--brand-300))",
          400: "hsl(var(--brand-400))",
          500: "hsl(var(--brand-500))",
        },
        blue: {
          50: "hsl(var(--blue-50))",
          100: "hsl(var(--blue-100))",
          200: "hsl(var(--blue-200))",
          300: "hsl(var(--blue-300))",
          400: "hsl(var(--blue-400))",
          500: "hsl(var(--blue-500))",
          600: "hsl(var(--blue-600))",
          700: "hsl(var(--blue-700))",
          800: "hsl(var(--blue-800))",
          900: "hsl(var(--blue-900))",
          950: "hsl(var(--blue-950))",
        },
        gray: {
          25: "hsl(var(--gray-25))",
          50: "hsl(var(--gray-50))",
          100: "hsl(var(--gray-100))",
          200: "hsl(var(--gray-200))",
          300: "hsl(var(--gray-300))",
          400: "hsl(var(--gray-400))",
          500: "hsl(var(--gray-500))",
          600: "hsl(var(--gray-600))",
          700: "hsl(var(--gray-700))",
          800: "hsl(var(--gray-800))",
          900: "hsl(var(--gray-900))",
          950: "hsl(var(--gray-950))",
        },
        green: {
          50: "hsl(var(--green-50))",
          100: "hsl(var(--green-100))",
          200: "hsl(var(--green-200))",
          300: "hsl(var(--green-300))",
          400: "hsl(var(--green-400))",
          500: "hsl(var(--green-500))",
          600: "hsl(var(--green-600))",
          700: "hsl(var(--green-700))",
          800: "hsl(var(--green-800))",
          900: "hsl(var(--green-900))",
          950: "hsl(var(--green-950))",
        },
        purple: {
          50: "hsl(var(--purple-50))",
          100: "hsl(var(--purple-100))",
          200: "hsl(var(--purple-200))",
          300: "hsl(var(--purple-300))",
          400: "hsl(var(--purple-400))",
          500: "hsl(var(--purple-500))",
          600: "hsl(var(--purple-600))",
          700: "hsl(var(--purple-700))",
          800: "hsl(var(--purple-800))",
          900: "hsl(var(--purple-900))",
          950: "hsl(var(--purple-950))",
        },
        red: {
          25: "hsl(var(--red-25))",
          50: "hsl(var(--red-50))",
          100: "hsl(var(--red-100))",
          200: "hsl(var(--red-200))",
          300: "hsl(var(--red-300))",
          400: "hsl(var(--red-400))",
          500: "hsl(var(--red-500))",
          600: "hsl(var(--red-600))",
          700: "hsl(var(--red-700))",
          800: "hsl(var(--red-800))",
          900: "hsl(var(--red-900))",
          950: "hsl(var(--red-950))",
        },
        yellow: {
          50: "hsl(var(--yellow-50))",
          100: "hsl(var(--yellow-100))",
          200: "hsl(var(--yellow-200))",
          300: "hsl(var(--yellow-300))",
          400: "hsl(var(--yellow-400))",
          500: "hsl(var(--yellow-500))",
          600: "hsl(var(--yellow-600))",
          700: "hsl(var(--yellow-700))",
          800: "hsl(var(--yellow-800))",
          900: "hsl(var(--yellow-900))",
          950: "hsl(var(--yellow-950))",
        },
        state: {
          error: "hsl(var(--state-error))",
          warning: "hsl(var(--state-warning))",
          info: "hsl(var(--state-info))",
        },
      },
      fontFamily: {
        sans: ["Pretendard", "-apple-system", ...defaultTheme.fontFamily.sans],
        // 인증카드 전용. 변수는 app/[locale]/layout.tsx 의 next/font 가 넣는다
        "card-mono": ["var(--font-card-mono)", "monospace"],
        "card-noto": ["var(--font-card-noto)", "sans-serif"],
        "card-inter": ["var(--font-card-inter)", "sans-serif"],
        "card-anton": ["var(--font-card-anton)", "sans-serif"],
      },
      // Design System Typography: text-{역할}-{굵기}-{px}
      fontSize: {
        "display-bold-36": [
          "36px",
          { lineHeight: "auto", letterSpacing: "-0.02em", fontWeight: "700" },
        ],
        "display-semibold-36": [
          "36px",
          { lineHeight: "auto", letterSpacing: "-0.02em", fontWeight: "600" },
        ],
        "display-bold-28": [
          "28px",
          { lineHeight: "auto", letterSpacing: "-0.02em", fontWeight: "700" },
        ],
        "headline-bold-24": [
          "24px",
          { lineHeight: "32px", letterSpacing: "-0.02em", fontWeight: "700" },
        ],
        "headline-semibold-22": [
          "22px",
          { lineHeight: "28px", letterSpacing: "-0.02em", fontWeight: "600" },
        ],
        "headline-bold-20": [
          "20px",
          { lineHeight: "28px", letterSpacing: "-0.02em", fontWeight: "700" },
        ],
        "headline-semibold-20": [
          "20px",
          { lineHeight: "28px", letterSpacing: "-0.02em", fontWeight: "600" },
        ],
        "title-bold-22": [
          "22px",
          { lineHeight: "auto", letterSpacing: "-0.02em", fontWeight: "700" },
        ],
        "title-bold-20": [
          "20px",
          { lineHeight: "26px", letterSpacing: "-0.02em", fontWeight: "700" },
        ],
        "title-bold-18": [
          "18px",
          { lineHeight: "auto", letterSpacing: "-0.02em", fontWeight: "700" },
        ],
        "title-bold-16": [
          "16px",
          { lineHeight: "auto", letterSpacing: "-0.02em", fontWeight: "700" },
        ],
        "title-semibold-20": [
          "20px",
          { lineHeight: "auto", letterSpacing: "-0.02em", fontWeight: "600" },
        ],
        "title-semibold-18": [
          "18px",
          { lineHeight: "24px", letterSpacing: "-0.02em", fontWeight: "600" },
        ],
        "title-semibold-17": [
          "17px",
          { lineHeight: "22px", letterSpacing: "-0.02em", fontWeight: "600" },
        ],
        "title-semibold-16": [
          "16px",
          { lineHeight: "22px", letterSpacing: "-0.02em", fontWeight: "600" },
        ],
        "title-semibold-14": [
          "14px",
          { lineHeight: "20px", letterSpacing: "-0.02em", fontWeight: "600" },
        ],
        "body-regular-18": [
          "18px",
          { lineHeight: "24px", letterSpacing: "-0.02em", fontWeight: "400" },
        ],
        "body-regular-17": [
          "17px",
          { lineHeight: "22px", letterSpacing: "-0.02em", fontWeight: "400" },
        ],
        "body-regular-16": [
          "16px",
          { lineHeight: "24px", letterSpacing: "-0.02em", fontWeight: "400" },
        ],
        "body-medium-16": [
          "16px",
          { lineHeight: "auto", letterSpacing: "-0.02em", fontWeight: "500" },
        ],
        "body-regular-15": [
          "15px",
          { lineHeight: "20px", letterSpacing: "-0.02em", fontWeight: "400" },
        ],
        "body-medium-15": [
          "15px",
          { lineHeight: "20px", letterSpacing: "-0.02em", fontWeight: "500" },
        ],
        "body-regular-14": [
          "14px",
          { lineHeight: "22px", letterSpacing: "-0.02em", fontWeight: "400" },
        ],
        "body-regular-13": [
          "13px",
          { lineHeight: "20px", letterSpacing: "-0.02em", fontWeight: "400" },
        ],
        "body-medium-12": [
          "12px",
          { lineHeight: "16px", letterSpacing: "0em", fontWeight: "500" },
        ],
        "body-regular-12": [
          "12px",
          { lineHeight: "16px", letterSpacing: "-0.02em", fontWeight: "400" },
        ],
        "label-semibold-15": [
          "15px",
          { lineHeight: "auto", letterSpacing: "-0.02em", fontWeight: "600" },
        ],
        "label-medium-14": [
          "14px",
          { lineHeight: "20px", letterSpacing: "-0.02em", fontWeight: "500" },
        ],
        "label-semibold-13": [
          "13px",
          { lineHeight: "auto", letterSpacing: "-0.02em", fontWeight: "600" },
        ],
        "label-medium-13": [
          "13px",
          { lineHeight: "auto", letterSpacing: "-0.02em", fontWeight: "500" },
        ],
        "label-regular-13": [
          "13px",
          { lineHeight: "auto", letterSpacing: "-0.02em", fontWeight: "400" },
        ],
        "label-semibold-12": [
          "12px",
          { lineHeight: "auto", letterSpacing: "0em", fontWeight: "600" },
        ],
        "label-semibold-10": [
          "10px",
          { lineHeight: "auto", letterSpacing: "0em", fontWeight: "600" },
        ],
        "caption-semibold-12": [
          "12px",
          { lineHeight: "auto", letterSpacing: "0em", fontWeight: "600" },
        ],
        "caption-regular-12": [
          "12px",
          { lineHeight: "22px", letterSpacing: "0em", fontWeight: "400" },
        ],
        "caption-semibold-11": [
          "11px",
          { lineHeight: "auto", letterSpacing: "0em", fontWeight: "600" },
        ],
        "caption-regular-11": [
          "11px",
          { lineHeight: "auto", letterSpacing: "0em", fontWeight: "400" },
        ],
        "caption-regular-10": [
          "10px",
          { lineHeight: "auto", letterSpacing: "0em", fontWeight: "400" },
        ],
      },
      borderRadius: {
        ...defaultTheme.borderRadius,
        "4": "4px",
        "6": "6px",
        "8": "8px",
        "12": "12px",
        "16": "16px",
        "20": "20px",
        "24": "24px",
        "32": "32px",
      },
      keyframes: {
        "accordion-down": {
          from: { height: "0" },
          to: { height: "var(--radix-accordion-content-height)" },
        },
        "accordion-up": {
          from: { height: "var(--radix-accordion-content-height)" },
          to: { height: "0" },
        },
        "spin-slow": {
          from: { transform: "rotate(0deg)" },
          to: { transform: "rotate(360deg)" },
        },
        fadeInDown: {
          "0%": { opacity: "0", transform: "translateY(-10px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        // 인증 완료(V6) 카드 발급 모션. certification-completion.tsx 에서만 쓴다
        "card-issue": {
          from: {
            opacity: "0",
            transform: "translateY(16%) rotate(-5deg) scale(0.92)",
          },
          to: { opacity: "1", transform: "translateY(0) rotate(0) scale(1)" },
        },
        "card-shine": {
          from: { transform: "translateX(-180%) skewX(-18deg)" },
          to: { transform: "translateX(380%) skewX(-18deg)" },
        },
        // 불꽃 한 줄기가 카드 가장자리(--spark-from)에서 바깥(--spark-to)으로 뻗으며 사라진다
        "spark-burst": {
          "0%": {
            opacity: "0",
            transform: "translateY(calc(var(--spark-from) * -1)) scaleY(0.4)",
          },
          "30%": { opacity: "1" },
          "100%": {
            opacity: "0",
            transform: "translateY(calc(var(--spark-to) * -1)) scaleY(1)",
          },
        },
      },
      animation: {
        "spin-slow": "spin-slow 2s linear infinite",
        "accordion-down": "accordion-down 0.2s ease-out",
        "accordion-up": "accordion-up 0.2s ease-out",
        fadeinDown: "fadeInDown 0.3s ease-in-out",
        // 살짝 넘쳤다 돌아오는 곡선이라 카드가 착 내려앉는다
        "card-issue": "card-issue 650ms cubic-bezier(0.34, 1.4, 0.64, 1) both",
        "card-shine": "card-shine 800ms cubic-bezier(0.23, 1, 0.32, 1) both",
        "spark-burst": "spark-burst 600ms cubic-bezier(0.23, 1, 0.32, 1) both",
      },
    },
  },
  plugins: [animate, typography],
} satisfies Config;

export default config;
