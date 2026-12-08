import { useEffect, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";

import {
  AI_MESSAGE_MAX_LENGTH,
  createConversation,
  getConversationMessages,
  getConversations,
  sendConversationMessage,
  type AiConversationTurn,
} from "../apis/ai/chat";
import { aiErrorMessage, isApiErrorCode } from "../apis/ai/errors";
import AiChatHeader from "../components/ai/AiChatHeader";
import AiChatInput from "../components/ai/AiChatInput";
import AiChatMessages, {
  type AiChatMessage,
} from "../components/ai/AiChatMessages";
import { createUuid } from "../util/uuid";
import { useGoBack } from "../hooks/useGoBack";
import { Skeleton, SkeletonGroup } from "../components/common/Skeleton";

const welcomeMessage: AiChatMessage = {
  id: "welcome",
  role: "assistant",
  content:
    "안녕하세요! 찾고 있는 음반의 분위기, 예산, LP·CD 같은 조건을 알려주시면 취향에 맞게 추천해드릴게요.",
};

const suggestedPrompts = [
  "비 오는 날 듣기 좋은 국내 인디 LP",
  "5만원 이하 입문용 재즈 앨범",
  "내 컬렉션과 겹치지 않는 음반",
];

/** 저장된 한 턴(질문+답변)을 화면 메시지 두 개로 바꾼다. */
const turnToMessages = (turn: AiConversationTurn): AiChatMessage[] => [
  { id: `${turn.clientMessageId}-q`, role: "user", content: turn.text },
  {
    id: `${turn.clientMessageId}-a`,
    role: "assistant",
    content: turn.response.reply,
    recommendations: turn.response.items,
    suggestedReplies: turn.response.suggestedReplies,
  },
];

/**
 * 대화방에 질문을 보낸다. 다른 탭 등에서 턴이 먼저 저장돼 409 AI_CONVERSATION_CHANGED가
 * 나면 같은 clientMessageId로 한 번 더 보낸다 (서버가 최신 기록으로 문맥을 다시 만든다).
 */
const sendWithRetry = async (
  conversationId: string,
  clientMessageId: string,
  text: string,
) => {
  try {
    return await sendConversationMessage(conversationId, clientMessageId, text);
  } catch (error) {
    if (!isApiErrorCode(error, "AI_CONVERSATION_CHANGED")) throw error;
    return sendConversationMessage(conversationId, clientMessageId, text);
  }
};

const AiChatPage = () => {
  const navigate = useNavigate();
  const goBack = useGoBack();
  const location = useLocation();
  const routeState = location.state as {
    initialMessage?: string;
    conversationId?: string;
    newChat?: boolean;
  } | null;
  const initialMessage = routeState?.initialMessage?.trim() ?? "";
  // 대화 목록에서 고른 대화방
  const selectedConversationId = routeState?.conversationId;
  const startsNew = Boolean(initialMessage) || routeState?.newChat === true;

  const [messages, setMessages] = useState<AiChatMessage[]>([welcomeMessage]);
  const [input, setInput] = useState("");
  const [conversationId, setConversationId] = useState<string>();
  const [isSending, setIsSending] = useState(false);
  // 대화 기록을 불러오는 중. 새 대화로 시작하면 불러오지 않는다.
  const [isLoadingHistory, setIsLoadingHistory] = useState(!startsNew);
  const initialized = useRef(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  const sendMessage = async (rawMessage: string) => {
    const content = rawMessage.trim().slice(0, AI_MESSAGE_MAX_LENGTH);
    if (!content || isSending || isLoadingHistory) return;

    const assistantId = createUuid();
    setMessages((current) => [
      ...current,
      { id: createUuid(), role: "user", content },
      { id: assistantId, role: "assistant", content: "" },
    ]);
    setInput("");
    setIsSending(true);

    try {
      // 대화방은 첫 질문을 보낼 때 만든다 (빈 대화방이 쌓이지 않게).
      let id = conversationId;
      if (!id) {
        id = (await createConversation()).conversationId;
        setConversationId(id);
      }

      const turn = await sendWithRetry(id, createUuid(), content);
      setMessages((current) =>
        current.map((message) =>
          message.id === assistantId
            ? {
                ...message,
                content: turn.response.reply,
                recommendations: turn.response.items,
                suggestedReplies: turn.response.suggestedReplies,
              }
            : message,
        ),
      );
    } catch (error) {
      setMessages((current) =>
        current.map((message) =>
          message.id === assistantId
            ? { ...message, content: aiErrorMessage(error), isError: true }
            : message,
        ),
      );
    } finally {
      setIsSending(false);
    }
  };

  // 처음 들어왔을 때 보여줄 대화를 정한다.
  // - 홈에서 질문을 들고 왔거나 목록에서 새 대화를 눌렀으면 새 대화
  // - 목록에서 대화방을 골랐으면 그 대화, 아니면 최근 대화를 이어 보여준다
  useEffect(() => {
    if (initialized.current) return;
    initialized.current = true;

    if (initialMessage) {
      void sendMessage(initialMessage);
      return;
    }
    if (startsNew) return;

    const loadConversation = async () => {
      try {
        const target = selectedConversationId
          ? { conversationId: selectedConversationId, lastTurnNumber: 1 }
          : (await getConversations(0, 1)).items[0];
        if (!target) return;
        // 질문 전송이 실패해 비어 있는 방이면 새로 만들지 않고 그 방을 이어 쓴다.
        if (target.lastTurnNumber === 0) {
          setConversationId(target.conversationId);
          return;
        }

        // 최근 순번부터 오므로 뒤집어서 시간순으로 보여준다 (최근 50턴까지).
        const turns = (await getConversationMessages(target.conversationId))
          .items;
        setConversationId(target.conversationId);
        setMessages([
          welcomeMessage,
          ...[...turns].reverse().flatMap(turnToMessages),
        ]);
      } catch (error) {
        // 기록을 못 불러와도 새 대화는 할 수 있다.
        console.error(error);
      } finally {
        setIsLoadingHistory(false);
      }
    };
    void loadConversation();
  });

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isSending]);

  const startNewConversation = () => {
    if (isSending) return;
    setConversationId(undefined);
    setMessages([welcomeMessage]);
    setInput("");
  };

  return (
    <main className="flex h-dvh w-full flex-col bg-page text-[#151923]">
      <AiChatHeader
        isSending={isSending || isLoadingHistory}
        onBack={() => goBack()}
        onNewChat={startNewConversation}
        onOpenList={() => navigate("/ai-chats")}
      />
      {isLoadingHistory ? (
        <SkeletonGroup
          label="이전 대화를 불러오는 중"
          className="flex flex-1 flex-col gap-4 px-4 py-5"
        >
          <Skeleton className="h-16 w-3/4 self-end rounded-2xl" />
          <Skeleton className="h-28 w-5/6 rounded-2xl" />
          <Skeleton className="h-12 w-2/3 self-end rounded-2xl" />
          <Skeleton className="h-20 w-5/6 rounded-2xl" />
        </SkeletonGroup>
      ) : (
        <AiChatMessages
          messages={messages}
          suggestedPrompts={suggestedPrompts}
          bottomRef={bottomRef}
          isSending={isSending}
          onPromptSelect={(prompt) => void sendMessage(prompt)}
          onAlbumClick={(albumId) => navigate(`/detail/${albumId}`)}
        />
      )}
      <AiChatInput
        value={input}
        isSending={isSending || isLoadingHistory}
        onChange={setInput}
        onSend={() => void sendMessage(input)}
      />
    </main>
  );
};

export default AiChatPage;
