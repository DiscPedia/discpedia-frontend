import type { ReviewItem, ReviewSort } from "../../apis/review";
import { HeartIcon, StarIcon } from "../common/icons";

interface Props {
  items: ReviewItem[];
  sort: ReviewSort;
  currentUserId?: string | null;
  loading?: boolean;
  error?: string | null;
  onSortChange?: (sort: ReviewSort) => void;
  onToggleLike?: (review: ReviewItem) => void;
  onEdit?: (review: ReviewItem) => void;
  onDelete?: (review: ReviewItem) => void;
  onReport?: (review: ReviewItem) => void;
}

const formatDate = (value: string) =>
  value.split("T")[0]?.replaceAll("-", ".") ?? value;

const ReviewList = ({
  items,
  sort,
  currentUserId = null,
  loading = false,
  error = null,
  onSortChange,
  onToggleLike,
  onEdit,
  onDelete,
  onReport,
}: Props) => {
  const sortButtonClass = (active: boolean) =>
    `rounded-full px-3 py-1 text-xs ${
      active
        ? "bg-white font-semibold text-gray-900 shadow-sm"
        : "text-gray-500"
    }`;

  return (
    <section className="bg-white px-5 pb-24">
      {/* 정렬은 오른쪽에 모아 둔다 */}
      <div className="mb-3 flex justify-end">
        <div
          className="flex items-center gap-1 rounded-full bg-gray-100 p-1"
          role="group"
          aria-label="리뷰 정렬"
        >
          <button
            type="button"
            onClick={() => onSortChange?.("LATEST")}
            className={sortButtonClass(sort === "LATEST")}
            aria-pressed={sort === "LATEST"}
          >
            최신순
          </button>
          <button
            type="button"
            onClick={() => onSortChange?.("RATING_DESC")}
            className={sortButtonClass(sort === "RATING_DESC")}
            aria-pressed={sort === "RATING_DESC"}
          >
            별점순
          </button>
        </div>
      </div>

      {loading && (
        <div className="space-y-3">
          {Array.from({ length: 3 }).map((_, index) => (
            <div
              key={index}
              className="h-28 rounded-2xl border border-gray-100 bg-gray-50 animate-pulse"
            />
          ))}
        </div>
      )}

      {!loading && error && (
        <div className="rounded-2xl border border-gray-100 p-4 text-sm text-gray-500">
          리뷰를 불러오지 못했습니다.
        </div>
      )}

      {!loading && !error && items.length === 0 && (
        <div className="rounded-2xl border border-gray-100 p-4 text-sm text-gray-500">
          아직 작성된 리뷰가 없습니다.
        </div>
      )}

      {!loading && !error && items.length > 0 && (
        <div className="space-y-3">
          {items.map((item) => {
            const isMine = Boolean(
              currentUserId && item.writer.userId === currentUserId,
            );

            return (
              <article
                key={item.reviewId}
                className="border border-gray-100 rounded-2xl p-4 shadow-sm"
              >
                <div className="flex items-center justify-between">
                  <div className="flex min-w-0 items-center gap-2">
                    <div className="w-7 h-7 shrink-0 rounded-full bg-gray-100 flex items-center justify-center text-xs">
                      {item.writer.profileInitial || item.writer.nickname[0]}
                    </div>
                    <span className="truncate text-sm font-semibold text-gray-900">
                      {item.writer.nickname}
                    </span>
                  </div>
                  <div className="flex shrink-0 items-center gap-1 text-xs font-semibold text-gray-700 tabular-nums">
                    <StarIcon className="h-3.5 w-3.5 text-star" />
                    {item.rating}
                  </div>
                </div>
                <p className="mt-2 whitespace-pre-wrap text-[13px] leading-relaxed text-gray-700">
                  {item.content}
                </p>
                <div className="mt-3 flex items-center justify-between text-xs text-gray-500">
                  <span>{formatDate(item.createdAt)}</span>
                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() => onToggleLike?.(item)}
                      className={`-my-2 flex items-center gap-1 py-2 font-medium tabular-nums ${
                        item.likedByMe ? "text-red-500" : "text-gray-500"
                      }`}
                      aria-label={item.likedByMe ? "좋아요 취소" : "좋아요"}
                      aria-pressed={item.likedByMe}
                    >
                      <HeartIcon
                        filled={item.likedByMe}
                        className="h-3.5 w-3.5"
                      />
                      {item.likeCount}
                    </button>
                    {!isMine && onReport && (
                      <button
                        type="button"
                        onClick={() => onReport(item)}
                        className="-my-2 py-2 font-medium text-gray-500"
                        aria-label={`${item.writer.nickname}님의 리뷰 신고`}
                      >
                        신고
                      </button>
                    )}
                    {isMine && (
                      <>
                        <button
                          type="button"
                          onClick={() => onEdit?.(item)}
                          className="-my-2 py-2 font-medium text-gray-600"
                        >
                          수정
                        </button>
                        <button
                          type="button"
                          onClick={() => onDelete?.(item)}
                          className="-my-2 py-2 font-medium text-red-500"
                        >
                          삭제
                        </button>
                      </>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
};

export default ReviewList;
