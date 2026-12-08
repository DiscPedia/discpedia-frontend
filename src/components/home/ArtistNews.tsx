import type { NotificationItem } from "../../apis/notification/notification";
import {
  formatTimeAgo,
  getNotificationMeta,
} from "../notification/notificationMeta";
import { getHighQualityCoverUrl } from "../../util/imageUtil";
import { ClockIcon, MusicNoteIcon } from "../common/icons";
import { MediaRowSkeleton, SkeletonGroup } from "../common/Skeleton";

type ItemProps = {
  item: NotificationItem;
  onClick: (item: NotificationItem) => void;
};

/** 홈 맨 위 배너: 아직 안 읽은 가장 최근 신보·예약판매 소식 */
export const ArtistNewsBanner = ({ item, onClick }: ItemProps) => (
  <section className="w-full">
    <button
      type="button"
      onClick={() => onClick(item)}
      className="flex w-full items-center gap-3 rounded-2xl border border-orange-100 bg-white px-4 py-3 text-left shadow-sm"
    >
      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-brand-soft text-brand-ink">
        {item.type === "PREORDER_REMINDER" ? (
          <ClockIcon className="h-5 w-5" />
        ) : (
          <MusicNoteIcon className="h-5 w-5" />
        )}
      </div>
      <div className="min-w-0 text-sm leading-snug text-gray-700">
        <p className="truncate font-semibold">{item.title}</p>
        <p className="truncate text-gray-500">{item.body}</p>
      </div>
    </button>
  </section>
);

type SectionProps = {
  items: NotificationItem[];
  loading: boolean;
  failed: boolean;
  onClick: (item: NotificationItem) => void;
};

/** 홈 '관심 아티스트 소식' 목록 (알림 API의 신보·예약판매 알림) */
export const ArtistNewsSection = ({
  items,
  loading,
  failed,
  onClick,
}: SectionProps) => {
  const emptyMessage = failed
    ? "관심 아티스트 소식을 불러오지 못했습니다."
    : "아직 소식이 없어요. 관심 아티스트의 신보·예약판매 소식이 생기면 알려드릴게요.";

  return (
    <section className="flex flex-col gap-3">
      <h2 className="text-lg font-semibold text-gray-900">
        관심 아티스트 소식
      </h2>
      {loading && items.length === 0 ? (
        <SkeletonGroup className="flex flex-col gap-3">
          <MediaRowSkeleton lines={3} />
          <MediaRowSkeleton lines={3} />
        </SkeletonGroup>
      ) : items.length === 0 ? (
        <p
          className={`rounded-2xl bg-white p-4 text-sm ${failed ? "text-red-600" : "text-gray-500"}`}
        >
          {emptyMessage}
        </p>
      ) : (
        items.map((item) => {
          const meta = getNotificationMeta(item.type);
          return (
            <button
              key={item.notificationId}
              type="button"
              onClick={() => onClick(item)}
              className="flex w-full items-center gap-4 rounded-2xl border border-gray-100 bg-white p-4 text-left shadow-sm"
            >
              {item.imageUrl ? (
                <img
                  src={getHighQualityCoverUrl(item.imageUrl)}
                  alt=""
                  className="h-12 w-12 shrink-0 rounded-lg bg-gray-100 object-cover"
                />
              ) : (
                <div
                  className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-full text-base font-bold ${meta.badge}`}
                >
                  {meta.icon}
                </div>
              )}
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold text-gray-900">
                  {item.title}
                </p>
                <p className="mt-1 line-clamp-2 text-xs text-gray-500">
                  {item.body}
                </p>
                <div className="mt-2 flex flex-wrap items-center gap-1">
                  <span
                    className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${meta.badge}`}
                  >
                    {meta.label}
                  </span>
                  <span className="text-[10px] text-gray-400">
                    {formatTimeAgo(item.createdAt)}
                  </span>
                </div>
              </div>
            </button>
          );
        })
      )}
    </section>
  );
};
