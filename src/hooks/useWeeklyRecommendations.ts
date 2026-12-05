import { useCallback, useEffect, useState } from "react";

import { aiErrorMessage, isApiErrorCode } from "../apis/ai/errors";
import {
  dismissRecommendation,
  getCurrentRecommendations,
  refreshRecommendations,
  type AiWeeklyRecommendation,
} from "../apis/ai/recommendation";

type State = {
  data: AiWeeklyRecommendation | null;
  loading: boolean;
  /** 취향 분석(모델 호출) 중 */
  refreshing: boolean;
  error: string | null;
};

/**
 * 주간 AI 추천 (홈 카드용). 추천이 없을 때 자동으로 분석하지 않고,
 * 사용자가 버튼을 눌렀을 때만 refresh를 부른다 (모델 호출이라 느리고 비용이 든다).
 */
export const useWeeklyRecommendations = (limit: number) => {
  const [state, setState] = useState<State>({
    data: null,
    loading: true,
    refreshing: false,
    error: null,
  });

  const load = useCallback(async () => {
    try {
      const data = await getCurrentRecommendations(limit);
      setState((s) => ({ ...s, data, loading: false, error: null }));
    } catch (error) {
      setState((s) => ({ ...s, loading: false, error: aiErrorMessage(error) }));
    }
  }, [limit]);

  useEffect(() => {
    void load();
  }, [load]);

  const refresh = async () => {
    setState((s) => ({ ...s, refreshing: true, error: null }));
    try {
      const data = await refreshRecommendations();
      setState((s) => ({
        ...s,
        data: { ...data, items: data.items.slice(0, limit) },
        refreshing: false,
      }));
    } catch (error) {
      // 다른 요청이 같은 주 결과를 먼저 만들었으면 그 결과를 읽어 온다.
      if (isApiErrorCode(error, "AI_RECOMMENDATION_REFRESH_CONFLICT")) {
        await load();
        setState((s) => ({ ...s, refreshing: false }));
        return;
      }
      setState((s) => ({
        ...s,
        refreshing: false,
        error: aiErrorMessage(error),
      }));
    }
  };

  /** 카드를 바로 빼고, 서버에서 숨긴 뒤 다음 추천으로 채운다. 실패하면 되돌린다. */
  const dismiss = async (albumId: number) => {
    const previous = state.data;
    setState((s) =>
      s.data
        ? {
            ...s,
            data: {
              ...s.data,
              items: s.data.items.filter((item) => item.albumId !== albumId),
            },
          }
        : s,
    );
    try {
      await dismissRecommendation(albumId);
      await load();
    } catch {
      setState((s) => ({ ...s, data: previous }));
    }
  };

  return { ...state, refresh, dismiss };
};
