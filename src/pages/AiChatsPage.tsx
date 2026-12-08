import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import {
  getConversationMessages,
  getConversations,
  type AiConversation,
} from "../apis/ai/chat";
import { useGoBack } from "../hooks/useGoBack";
import PageHeader, { HeaderAction } from "../components/common/PageHeader";
import { Skeleton, SkeletonGroup } from "../components/common/Skeleton";
import Spinner from "../components/common/Spinner";
import EmptyState from "../components/common/EmptyState";
import { ChatIcon } from "../components/common/icons";

type ConversationRow = AiConversation & {
  /** 대화방의 마지막 질문. 못 읽었으면 null */
  lastQuestion: string | null;
};

const PAGE_SIZE = 20;

/** "방금", "10분 전", "3시간 전", "4일 전", 일주일이 넘으면 "12월 1일" */
const formatUpdatedAt = (iso: string, now = Date.now()) => {
  const diffMin = Math.max(
    0,
    Math.floor((now - new Date(iso).getTime()) / 60000),
  );
  if (diffMin < 1) return "방금";
  if (diffMin < 60) return `${diffMin}분 전`;
  const diffHour = Math.floor(diffMin / 60);
  if (diffHour < 24) return `${diffHour}시간 전`;
  const diffDay = Math.floor(diffHour / 24);
  if (diffDay < 7) return `${diffDay}일 전`;
  const date = new Date(iso);
  return `${date.getMonth() + 1}월 ${date.getDate()}일`;
};

/**
 * 대화방 응답에 제목이 없어서, 목록에 보여줄 마지막 질문을 방마다 최근 한 턴만 따로 읽는다.
 * (백엔드가 목록 응답에 미리보기 문구를 내려주면 이 호출은 없앨 수 있다)
 */
const withLastQuestion = (
  conversations: AiConversation[],
): Promise<ConversationRow[]> =>
  Promise.all(
    conversations.map(async (conversation) => {
      try {
        const turn = (
          await getConversationMessages(conversation.conversationId, 0, 1)
        ).items[0];
        return { ...conversation, lastQuestion: turn?.text ?? null };
      } catch {
        return { ...conversation, lastQuestion: null };
      }
    }),
  );

/** AI 대화 목록. 지난 대화를 골라 이어서 볼 수 있다. */
const AiChatsPage = () => {
  const navigate = useNavigate();
  const goBack = useGoBack("/ai-chat");
  const [rows, setRows] = useState<ConversationRow[]>([]);
  const [page, setPage] = useState(0);
  const [hasNext, setHasNext] = useState(false);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  const loadPage = useCallback(async (target: number) => {
    const result = await getConversations(target, PAGE_SIZE);
    // 질문을 한 번도 못 보낸 빈 대화방은 보여주지 않는다
    const filled = result.items.filter((item) => item.lastTurnNumber > 0);
    const nextRows = await withLastQuestion(filled);
    setRows((prev) => (target === 0 ? nextRows : [...prev, ...nextRows]));
    setPage(result.page);
    setHasNext(result.hasNext);
  }, []);

  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      try {
        await loadPage(0);
      } catch {
        if (!cancelled) setErrorMessage("대화 목록을 불러오지 못했어요.");
      } finally {
        if (!cancelled) setLoading(false);
      }
    };
    void load();
    return () => {
      cancelled = true;
    };
  }, [loadPage]);

  const loadMore = async () => {
    if (!hasNext || loadingMore) return;
    setLoadingMore(true);
    try {
      await loadPage(page + 1);
    } catch {
      window.alert("대화 목록을 더 불러오지 못했어요.");
    } finally {
      setLoadingMore(false);
    }
  };

  const openConversation = (conversationId: string) =>
    navigate("/ai-chat", { state: { conversationId } });

  return (
    <main className="flex min-h-dvh w-full flex-col bg-page text-[#151923]">
      <PageHeader
        title="대화 목록"
        onBack={goBack}
        right={
          <HeaderAction
            onClick={() => navigate("/ai-chat", { state: { newChat: true } })}
            tone="primary"
          >
            새 대화
          </HeaderAction>
        }
      />

      <div className="flex flex-1 flex-col gap-2.5 px-4 pb-10 pt-4">
        {loading && rows.length === 0 ? (
          <SkeletonGroup className="flex flex-col gap-2.5">
            {[0, 1, 2, 3].map((key) => (
              <div
                key={key}
                className="space-y-2 rounded-2xl bg-white px-4 py-4"
              >
                <Skeleton className="h-4 w-4/5" />
                <Skeleton className="h-3 w-24" />
              </div>
            ))}
          </SkeletonGroup>
        ) : rows.length === 0 && errorMessage ? (
          <p className="rounded-2xl bg-white p-4 text-sm text-red-600">
            {errorMessage}
          </p>
        ) : rows.length === 0 ? (
          <EmptyState
            icon={<ChatIcon />}
            title="아직 AI와 나눈 대화가 없어요"
            description="듣고 싶은 분위기나 예산을 말하면 음반을 추천해 드려요."
            actionLabel="새 대화 시작"
            onAction={() => navigate("/ai-chat", { state: { newChat: true } })}
          />
        ) : (
          rows.map((row) => (
            <button
              key={row.conversationId}
              type="button"
              onClick={() => openConversation(row.conversationId)}
              className="cursor-pointer rounded-2xl bg-white px-4 py-3.5 text-left hover:bg-gray-50"
            >
              <p className="truncate text-[15px] font-semibold">
                {row.lastQuestion ?? "대화 내용을 불러오지 못했어요"}
              </p>
              <p className="mt-1 text-xs text-[#9ba1aa]">
                질문 {row.lastTurnNumber}개 · {formatUpdatedAt(row.updatedAt)}
              </p>
            </button>
          ))
        )}
        {hasNext && (
          <button
            type="button"
            onClick={() => void loadMore()}
            disabled={loadingMore}
            aria-busy={loadingMore || undefined}
            className="flex cursor-pointer items-center justify-center gap-2 py-3 text-sm font-semibold text-[#5b6270] disabled:cursor-progress"
          >
            {loadingMore && <Spinner />}더 보기
          </button>
        )}
      </div>
    </main>
  );
};

export default AiChatsPage;
