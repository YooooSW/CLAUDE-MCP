"use server";

export type SubscribeState =
  | { status: "idle" }
  | { status: "success" }
  | { status: "error"; message: string };

export async function subscribe(
  _prev: SubscribeState,
  formData: FormData,
): Promise<SubscribeState> {
  const email = String(formData.get("email") ?? "").trim();
  const honeypot = String(formData.get("website") ?? "").trim();

  if (honeypot) {
    return { status: "success" };
  }

  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return { status: "error", message: "올바른 이메일 주소를 입력해주세요." };
  }

  const apiKey = process.env.BUTTONDOWN_API_KEY;

  if (!apiKey) {
    if (process.env.NODE_ENV !== "production") {
      console.log("[subscribe] no BUTTONDOWN_API_KEY — dev mode dry-run", email);
      return { status: "success" };
    }
    return {
      status: "error",
      message: "구독 시스템이 아직 준비되지 않았습니다. 잠시 후 다시 시도해주세요.",
    };
  }

  try {
    const res = await fetch("https://api.buttondown.com/v1/subscribers", {
      method: "POST",
      headers: {
        Authorization: `Token ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ email_address: email, type: "regular" }),
    });

    if (res.ok || res.status === 201) {
      return { status: "success" };
    }

    if (res.status === 400) {
      const data = (await res.json().catch(() => null)) as
        | { detail?: string; code?: string }
        | null;
      if (data?.code === "email_already_exists") {
        return { status: "success" };
      }
      return {
        status: "error",
        message: data?.detail ?? "구독에 실패했습니다. 잠시 후 다시 시도해주세요.",
      };
    }

    return {
      status: "error",
      message: "구독 서버에 문제가 발생했습니다. 잠시 후 다시 시도해주세요.",
    };
  } catch {
    return {
      status: "error",
      message: "네트워크 오류로 구독에 실패했습니다.",
    };
  }
}
