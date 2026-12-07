/**
 * 액세스 토큰 저장소. localStorage를 직접 만지지 말고 여기를 거쳐야
 * 로그아웃·만료 때 ProtectedRoute가 바로 알아채고 로그인 화면으로 보낸다.
 */
const ACCESS_TOKEN_KEY = "accessToken";
/** 만료로 로그아웃됐을 때 로그인 화면에서 한 번 안내하기 위한 표시 */
const SESSION_EXPIRED_KEY = "auth_session_expired";

const listeners = new Set<() => void>();
const notify = () => listeners.forEach((listener) => listener());

export const getAccessToken = () => {
  try {
    return localStorage.getItem(ACCESS_TOKEN_KEY);
  } catch {
    return null;
  }
};

export const setAccessToken = (token: string) => {
  localStorage.setItem(ACCESS_TOKEN_KEY, token);
  sessionStorage.removeItem(SESSION_EXPIRED_KEY);
  notify();
};

export const clearAccessToken = (reason?: "expired") => {
  localStorage.removeItem(ACCESS_TOKEN_KEY);
  if (reason === "expired") sessionStorage.setItem(SESSION_EXPIRED_KEY, "1");
  notify();
};

/** 로그인 화면에서 한 번만 읽고 지운다. */
export const consumeSessionExpired = () => {
  const expired = sessionStorage.getItem(SESSION_EXPIRED_KEY) === "1";
  sessionStorage.removeItem(SESSION_EXPIRED_KEY);
  return expired;
};

/** 같은 탭의 변경과 다른 탭의 로그인·로그아웃(storage 이벤트)을 모두 구독한다. */
export const subscribeAccessToken = (listener: () => void) => {
  const onStorage = (event: StorageEvent) => {
    if (event.key === ACCESS_TOKEN_KEY || event.key === null) listener();
  };
  listeners.add(listener);
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
};
