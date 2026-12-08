import type { ReactNode } from "react";

/**
 * 내용이 뜨기 전 자리 표시. 실제 내용과 같은 크기로 그려 화면이 덜컹거리지 않게 한다.
 * '동작 줄이기'를 켠 기기에서는 깜빡이지 않는다.
 */
export const Skeleton = ({ className = "" }: { className?: string }) => {
  // 모서리·색을 따로 준 경우에는 기본값을 빼서, 같은 속성의 클래스가 겹치지 않게 한다.
  const radius = /(^|\s)rounded/.test(className) ? "" : "rounded-md";
  const color = /(^|\s)bg-/.test(className) ? "" : "bg-gray-200";

  return (
    <div
      aria-hidden="true"
      className={`animate-pulse motion-reduce:animate-none ${radius} ${color} ${className}`}
    />
  );
};

/** 스켈레톤 묶음. 화면 낭독기에는 '불러오는 중' 한 번만 읽힌다. */
export const SkeletonGroup = ({
  children,
  className = "",
  label = "불러오는 중",
}: {
  children: ReactNode;
  className?: string;
  label?: string;
}) => (
  <div role="status" aria-busy="true" aria-label={label} className={className}>
    {children}
  </div>
);

/** 썸네일 + 글 두세 줄짜리 카드 (알림, 아티스트 소식 등) */
export const MediaRowSkeleton = ({ lines = 2 }: { lines?: number }) => (
  <div className="flex items-start gap-3 rounded-2xl bg-white p-4">
    <Skeleton className="h-12 w-12 shrink-0 rounded-lg" />
    <div className="min-w-0 flex-1 space-y-2 py-0.5">
      <Skeleton className="h-4 w-2/5" />
      <Skeleton className="h-3.5 w-11/12" />
      {lines > 2 && <Skeleton className="h-3.5 w-3/5" />}
    </div>
  </div>
);
