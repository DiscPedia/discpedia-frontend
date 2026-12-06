import { useCallback } from "react";
import { useLocation, useNavigate } from "react-router-dom";

/**
 * 뒤로 가기. 앱 안에서 이동해 온 기록이 있으면 이전 화면으로 돌아가고(검색어 등 그 화면의
 * 주소 상태가 그대로 복원된다), 링크로 바로 들어와 이전 기록이 없으면 fallback으로 간다.
 * 그냥 navigate(-1)을 쓰면 직접 들어온 경우 사이트 밖으로 나가 버린다.
 */
export const useGoBack = (fallback = "/home") => {
  const navigate = useNavigate();
  const location = useLocation();

  return useCallback(() => {
    // react-router는 첫 진입 화면의 location.key를 "default"로 둔다
    if (location.key === "default") navigate(fallback, { replace: true });
    else navigate(-1);
  }, [fallback, location.key, navigate]);
};
