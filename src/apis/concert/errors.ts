import { ApiError } from "../auth/ApiService";

/** 백엔드 errorCode별 안내 문구 (V1ConcertRecordService, GlobalExceptionHandler 기준) */
const MESSAGES: Record<string, string> = {
  CONCERT_RECORD_ALREADY_EXISTS:
    "같은 공연·날짜·공연장·회차의 기록이 이미 있어요.",
  INVALID_ATTENDANCE_DATE:
    "아직 열리지 않은 공연은 '다녀옴'으로 기록할 수 없어요. 관람 예정으로 저장해 주세요.",
  INVALID_CONCERT_DATE: "공연 날짜를 다시 확인해 주세요.",
  CONCERT_RECORD_NOT_ATTENDED:
    "다녀온 공연에만 후기와 셋리스트를 남길 수 있어요.",
  ARTIST_NOT_FOUND: "선택한 아티스트를 찾지 못했어요. 다시 선택해 주세요.",
  CONCERT_RECORD_NOT_FOUND: "관람 기록을 찾을 수 없어요. 삭제되었을 수 있어요.",
  RESOURCE_ACCESS_DENIED: "이 관람 기록에 접근할 수 없어요.",
  KOPIS_UNAVAILABLE: "공연 정보를 불러올 수 없어요. 잠시 후 다시 시도해 주세요.",
  KOPIS_NOT_CONFIGURED: "공연 정보 조회를 준비 중이에요. 관람 기록은 직접 등록할 수 있어요.",
  PERFORMANCE_NOT_FOUND: "선택한 공연 정보를 찾을 수 없어요. 다른 공연을 선택하거나 직접 등록해 주세요.",
};

/**
 * 공연 관람 기록 API 실패를 사용자 안내 문구로 바꾼다.
 * 알려진 errorCode → 상태 코드별 문구 → fallback(화면별 기본 문구) 순으로 고른다.
 */
export const concertErrorMessage = (error: unknown, fallback: string) => {
  if (!(error instanceof ApiError)) {
    // fetch 자체가 실패한 경우 (네트워크 끊김 등)
    return error instanceof TypeError
      ? "네트워크 연결을 확인하고 다시 시도해 주세요."
      : fallback;
  }

  const known = error.errorCode ? MESSAGES[error.errorCode] : undefined;
  if (known) return known;

  if (error.status === 400) return "입력한 내용을 다시 확인해 주세요.";
  if (error.status === 401) return "로그인이 필요해요. 다시 로그인해 주세요.";
  if (error.status === 404) return MESSAGES.CONCERT_RECORD_NOT_FOUND;
  if (error.status >= 500)
    return "서버에 문제가 생겼어요. 잠시 후 다시 시도해 주세요.";
  return fallback;
};
