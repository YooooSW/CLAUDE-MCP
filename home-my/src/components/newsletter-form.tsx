"use client";

import { useActionState } from "react";
import { subscribe, type SubscribeState } from "@/app/actions/subscribe";

const initial: SubscribeState = { status: "idle" };

export function NewsletterForm() {
  const [state, formAction, pending] = useActionState(subscribe, initial);

  if (state.status === "success") {
    return (
      <p className="mono text-[13px] text-[var(--accent-ink)] tracking-[0.04em]">
        ✓ 구독 완료. 확인 이메일을 보냈습니다.
      </p>
    );
  }

  return (
    <>
      <form
        action={formAction}
        className="flex max-w-[420px] mx-auto border border-[var(--ink)] bg-[var(--paper)]"
      >
        <input
          type="text"
          name="website"
          tabIndex={-1}
          autoComplete="off"
          className="hidden"
          aria-hidden
        />
        <input
          type="email"
          name="email"
          required
          placeholder="이메일 주소"
          disabled={pending}
          className="flex-1 border-none bg-transparent text-[14px] px-3.5 py-[13px] outline-none text-[var(--ink)] placeholder:text-[var(--soft)] disabled:opacity-60"
        />
        <button
          type="submit"
          disabled={pending}
          className="border-none border-l border-[var(--ink)] bg-[var(--accent)] text-white text-[13px] font-bold px-[22px] cursor-pointer tracking-[0.04em] whitespace-nowrap transition-colors hover:bg-[var(--accent-ink)] disabled:opacity-60"
          style={{ borderLeft: "1px solid var(--ink)" }}
        >
          {pending ? "전송중" : "구독"}
        </button>
      </form>
      {state.status === "error" && (
        <p className="mt-3 text-[13px] text-[#b34a4a]">{state.message}</p>
      )}
    </>
  );
}
