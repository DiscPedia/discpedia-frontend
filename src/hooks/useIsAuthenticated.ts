import { useSyncExternalStore } from "react";

import { getAccessToken, subscribeAccessToken } from "../apis/auth/token";

const hasToken = () => getAccessToken() !== null;

/** 토큰이 생기거나 지워지면(로그아웃·만료·다른 탭) 다시 렌더한다. */
export const useIsAuthenticated = () =>
  useSyncExternalStore(subscribeAccessToken, hasToken);
