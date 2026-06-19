export const siteConfig = {
  name: "Home My",
  description:
    "공간을 다루는 사람을 위한 한국어 가이드. 유행이 아니라 빛과 동선, 비례를 다시 본다. 스마트홈은 그 안의 도구 하나로 다룬다.",
  url:
    process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "") ??
    "https://homemy.kr",
  locale: "ko_KR",
} as const;
