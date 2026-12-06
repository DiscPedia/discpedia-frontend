import type { NotificationItem } from "../../apis/notification/notification";
import { getHighQualityCoverUrl } from "../../util/imageUtil";
import { formatTimeAgo, getNotificationMeta } from "./notificationMeta";

type Props = {
  item: NotificationItem;
  onClick: (item: NotificationItem) => void;
};

/** 알림 한 건. 안 읽은 알림은 주황 테두리 + 점으로 구분한다. */
const NotificationCard = ({ item, onClick }: Props) => {
  const meta = getNotificationMeta(item.type);

  return (
    <button
      type="button"
      onClick={() => onClick(item)}
      className={`flex w-full gap-3 rounded-2xl border bg-white p-4 text-left ${
        item.read ? "border-transparent" : "border-orange-200"
      }`}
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
        <div className="flex items-center gap-2">
          <span
            className={`rounded px-1.5 py-0.5 text-[11px] font-bold ${meta.badge}`}
          >
            {meta.label}
          </span>
          <span className="text-xs text-gray-400">
            {formatTimeAgo(item.createdAt)}
          </span>
          {!item.read && (
            <span
              className="ml-auto h-2 w-2 rounded-full bg-[#ED732E]"
              aria-label="읽지 않음"
            />
          )}
        </div>
        <p className="mt-1.5 text-[15px] font-bold text-gray-900">
          {item.title}
        </p>
        <p className="mt-1 text-[13px] leading-5 text-gray-600">{item.body}</p>
      </div>
    </button>
  );
};

export default NotificationCard;
