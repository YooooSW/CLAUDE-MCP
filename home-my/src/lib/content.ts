export type Category = {
  slug: "interior" | "basics" | "guides" | "reviews";
  title: string;
  tagline: string;
  description: string;
  /** 카테고리 4분할 카드에서 보이는 도면 라벨 (CAT. 01 등) */
  no: string;
};

export const categories: Category[] = [
  {
    slug: "interior",
    title: "인테리어",
    tagline: "공간을 읽는 법.",
    description:
      "유행 대신 원리. 빛과 동선, 비례를 처음부터 다시 본다. 사진의 미려함보다 방이 실제로 작동하는지를 묻는다.",
    no: "CAT. 01",
  },
  {
    slug: "basics",
    title: "IoT 기초",
    tagline: "스마트홈, 처음부터.",
    description:
      "센서·허브·프로토콜. 사기 전에 알아야 할 용어부터, 공간을 다루는 도구로서의 IoT.",
    no: "CAT. 02",
  },
  {
    slug: "guides",
    title: "가이드",
    tagline: "단계별 실전.",
    description:
      "오늘 당장 바꿀 수 있는 것들의, 순서가 있는 목록. Matter 페어링부터 무드 자동화까지.",
    no: "CAT. 03",
  },
  {
    slug: "reviews",
    title: "기기 리뷰",
    tagline: "직접 써본 것만.",
    description:
      "협찬 없이. 최소 두 달 쓰고 적는다. Philips Hue, Yeelight, IKEA, SmartThings.",
    no: "CAT. 04",
  },
];

export type Post = {
  slug: string;
  category: Category["slug"];
  title: string;
  excerpt: string;
  date: string;
  readingTime: string;
  /** 도면용 짧은 카테고리 라벨. 없으면 카테고리 title 사용. */
  kicker?: string;
};

export const posts: Post[] = [
  {
    slug: "minimalism-critique",
    category: "interior",
    title: "비싸게 비워둔 방 — 미니멀리즘이 파는 것",
    excerpt:
      "비움은 더 이상 적게 가지는 일이 아니다. 그것은 잘 숨기는 기술이 되었다.",
    date: "2026-06-12",
    readingTime: "9분",
    kicker: "공간을 읽는 법",
  },
  {
    slug: "maximalism-critique",
    category: "interior",
    title: "맥시멀리즘은 미니멀의 반작용일 뿐인가",
    excerpt:
      "채워졌다는 사실 자체에는 어떤 미학도 자동으로 발생하지 않는다. 누적과 편집의 차이.",
    date: "2026-06-10",
    readingTime: "8분",
    kicker: "공간을 읽는 법",
  },
  {
    slug: "circulation-basics",
    category: "interior",
    title: "방의 첫 번째는 가구가 아니라 동선이다",
    excerpt:
      "거주 공간의 품질은 채운 면적이 아니라 비운 면적에서 결정된다. mm 단위로 다시 읽는 동선.",
    date: "2026-06-08",
    readingTime: "8분",
    kicker: "공간을 읽는 법",
  },
  {
    slug: "low-ceiling-basics",
    category: "interior",
    title: "천장이 낮은 집에서 사는 법",
    excerpt:
      "층고가 낮은 것이 아니라 낮아 보이게 둔 것이다. 한국 아파트 2.3~2.4m의 현실에서.",
    date: "2026-06-06",
    readingTime: "9분",
    kicker: "공간을 읽는 법",
  },
  {
    slug: "lighting-mood-guide",
    category: "interior",
    title: "인테리어 스타일별 조명 색온도 가이드",
    excerpt:
      "북유럽, 미드센추리, 인더스트리얼 — 같은 공간도 색온도 하나로 완전히 달라진다.",
    date: "2026-06-01",
    readingTime: "7분",
    kicker: "도구로서의 빛",
  },
  {
    slug: "living-room-setup",
    category: "interior",
    title: "거실 스마트홈 구성 추천 — 첫 30만 원",
    excerpt:
      "처음 사는 사람이 후회하지 않을 조합. 무엇을 사고 무엇은 미루어도 되는지.",
    date: "2026-05-25",
    readingTime: "9분",
    kicker: "도구로서의 빛",
  },
  {
    slug: "what-is-iot",
    category: "basics",
    title: "IoT란 무엇인가 — 공간을 다루는 사람을 위한 정의",
    excerpt:
      "사물인터넷이라는 말이 너무 추상적으로 느껴진다면, 거실에 있는 조명 스위치 하나에서부터.",
    date: "2026-06-04",
    readingTime: "6분",
  },
  {
    slug: "matter-protocol",
    category: "basics",
    title: "Matter 프로토콜이란? 2026년 현재의 위치",
    excerpt:
      "왜 모든 빅테크가 Matter에 줄을 섰는가. 그리고 한국 사용자에게 이것이 의미하는 것.",
    date: "2026-05-28",
    readingTime: "8분",
  },
  {
    slug: "smart-home-vs-hubs",
    category: "basics",
    title: "Apple Home vs Google Home vs SmartThings",
    excerpt:
      "세 허브의 차이를 인테리어 사용자의 관점에서 비교한다. 무엇을 살지 정하기 전에.",
    date: "2026-05-21",
    readingTime: "10분",
  },
  {
    slug: "philips-hue-vs-yeelight",
    category: "reviews",
    title: "Philips Hue vs Yeelight — 두 달간 같이 써본 결론",
    excerpt:
      "가격은 절반, 색감은? 안정성은? 한국에서 진짜로 살만한 건 어느 쪽인가.",
    date: "2026-05-30",
    readingTime: "8분",
  },
  {
    slug: "matter-pairing",
    category: "guides",
    title: "Matter 기기 페어링 하는 법 — 5분 안에",
    excerpt:
      "QR 코드 하나로 끝나는 줄 알았는데 안 될 때, 무엇을 확인해야 하는가.",
    date: "2026-05-18",
    readingTime: "5분",
  },
];

export function getPostsByCategory(category: Category["slug"]) {
  return posts.filter((p) => p.category === category);
}

export function getPost(slug: string) {
  return posts.find((p) => p.slug === slug);
}

export function getCategory(slug: string) {
  return categories.find((c) => c.slug === slug);
}
