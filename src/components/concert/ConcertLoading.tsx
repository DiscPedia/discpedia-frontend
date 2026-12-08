import { Skeleton, SkeletonGroup } from "../common/Skeleton";

/** 관람 기록 화면에서 내용을 불러오는 동안 보여 주는 자리 표시 */
const ConcertLoading = ({ rows = 3 }: { rows?: number }) => (
  <SkeletonGroup className="flex flex-col gap-3">
    {Array.from({ length: rows }, (_, key) => (
      <div key={key} className="concert-card flex gap-3 p-4">
        <Skeleton className="h-16 w-12 shrink-0 rounded-lg" />
        <div className="flex-1 space-y-2 py-0.5">
          <Skeleton className="h-4 w-3/5" />
          <Skeleton className="h-3 w-2/5" />
          <Skeleton className="h-3 w-1/3" />
        </div>
      </div>
    ))}
  </SkeletonGroup>
);

export default ConcertLoading;
