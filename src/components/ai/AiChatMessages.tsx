import type { RefObject } from "react";

import type { AiRecommendationCard } from "../../apis/ai/recommendation";
import Logo from "../../assets/logo.svg";
import AiRecommendationList from "./AiRecommendationList";

export type AiChatMessage = {
  id: string;
  role: "user" | "assistant";
  content: string;
  recommendations?: AiRecommendationCard[];
  /** AI가 제안한 다음 질문. 마지막 답변에만 보여준다. */
  suggestedReplies?: string[];
  isError?: boolean;
};

type AiChatMessagesProps = {
  messages: AiChatMessage[];
  suggestedPrompts: string[];
  bottomRef: RefObject<HTMLDivElement | null>;
  onPromptSelect: (prompt: string) => void;
  onAlbumClick: (albumId: number) => void;
  /** 질문을 보내는 중에는 제안 질문을 누를 수 없다 */
  isSending: boolean;
};

const AiChatMessages = ({
  messages,
  suggestedPrompts,
  bottomRef,
  onPromptSelect,
  onAlbumClick,
  isSending,
}: AiChatMessagesProps) => {
  const lastMessage = messages[messages.length - 1];
  const followUps =
    lastMessage?.role === "assistant" && !isSending
      ? (lastMessage.suggestedReplies ?? [])
      : [];

  return (
    <section
      className="min-h-0 flex-1 overflow-y-auto px-4 py-5"
      aria-label="AI 추천 대화"
    >
      <div className="flex flex-col gap-4">
        {messages.map((message) => (
          <article
            key={message.id}
            className={`flex items-start gap-2.5 ${
              message.role === "user" ? "justify-end" : "justify-start"
            }`}
          >
            {message.role === "assistant" && (
              <div className="flex h-10 w-[72px] shrink-0 items-center justify-center rounded-full bg-white px-2 shadow-sm">
                {/* 모바일 앱과 같은 글자 로고 */}
                <img src={Logo} alt="DiscPedia" className="h-2.5 w-14" />
              </div>
            )}
            <div
              className={`max-w-[calc(100%-82px)] rounded-[22px] px-4 py-3 text-sm leading-6 shadow-sm ${
                message.role === "user"
                  ? "rounded-tr-md bg-[#f3732a] text-white"
                  : message.isError
                    ? "rounded-tl-md bg-[#fff1ec] text-[#b7431d]"
                    : "rounded-tl-md bg-white text-[#1f2632]"
              }`}
            >
              {message.content ? (
                <p className="whitespace-pre-wrap">{message.content}</p>
              ) : (
                <p className="animate-pulse text-[#9ba1aa]">
                  추천을 찾고 있어요…
                </p>
              )}
              {message.recommendations &&
                message.recommendations.length > 0 && (
                  <AiRecommendationList
                    items={message.recommendations}
                    onAlbumClick={onAlbumClick}
                  />
                )}
            </div>
          </article>
        ))}
      </div>

      {(messages.length === 1 || followUps.length > 0) && (
        <div className="mt-4 flex flex-wrap justify-end gap-2 pl-12">
          {(messages.length === 1 ? suggestedPrompts : followUps).map(
            (prompt) => (
              <button
                type="button"
                key={prompt}
                onClick={() => onPromptSelect(prompt)}
                className="cursor-pointer rounded-full border border-[#dde0e5] bg-white px-3 py-2 text-xs text-[#4b5563] shadow-sm"
              >
                {prompt}
              </button>
            ),
          )}
        </div>
      )}
      <div ref={bottomRef} />
    </section>
  );
};

export default AiChatMessages;
