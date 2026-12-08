import type { ReactNode } from "react";

import BackButton from "./BackButton";
import Spinner from "./Spinner";

interface Props {
  title: string;
  onBack: () => void;
  backLabel?: string;
  /** 오른쪽 동작 (HeaderAction 등) */
  right?: ReactNode;
  /** 제목 줄 아래에 붙는 내용 (필터 칩 등) */
  children?: ReactNode;
}

/**
 * 탭 밖 화면의 상단바. 뒤로 가기 · 가운데 제목 · 오른쪽 동작으로 모든 화면이 같은 모양을 쓴다.
 * 좌우 칸 너비가 같아 오른쪽 동작이 길어도 제목이 가운데에 머문다.
 */
const PageHeader = ({ title, onBack, backLabel, right, children }: Props) => (
  <header className="shrink-0 border-b border-gray-100 bg-white">
    <div className="grid h-14 grid-cols-[1fr_auto_1fr] items-center gap-2 px-4">
      <BackButton
        onClick={onBack}
        label={backLabel}
        className="justify-self-start"
      />
      <h1 className="min-w-0 truncate text-center text-base font-semibold text-gray-900">
        {title}
      </h1>
      <div className="flex items-center gap-3 justify-self-end">{right}</div>
    </div>
    {children}
  </header>
);

interface ActionProps {
  children: ReactNode;
  onClick: () => void;
  disabled?: boolean;
  /** primary: 이 화면의 주요 동작(등록, 새 대화). 기본은 보조 동작. */
  tone?: "primary" | "muted";
  /** 처리 중. 글자는 그대로 두고 앞에 스피너를 붙인다. */
  loading?: boolean;
}

/** 상단바 오른쪽의 글자 버튼 */
export const HeaderAction = ({
  children,
  onClick,
  disabled = false,
  tone = "muted",
  loading = false,
}: ActionProps) => (
  <button
    type="button"
    onClick={onClick}
    disabled={disabled}
    aria-busy={loading || undefined}
    className={`-mx-1 flex items-center gap-1.5 rounded-md px-1 py-2 text-sm font-semibold ${
      // 처리 중에는 흐리게 하지 않고 읽히는 회색으로 둔다 (스피너와 같은 톤).
      loading
        ? "cursor-progress text-gray-500"
        : `disabled:cursor-not-allowed disabled:text-gray-300 ${
            tone === "primary" ? "text-brand" : "text-gray-600"
          }`
    }`}
  >
    {loading && <Spinner className="h-3.5 w-3.5" />}
    {children}
  </button>
);

export default PageHeader;
