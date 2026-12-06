import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";

import backArrow from "../assets/backArrow.svg";
import SettingIcon from "../assets/setting.svg";
import {
  albumIdFromNotification,
  getNotifications,
  readAllNotifications,
  readNotification,
  type NotificationItem,
  type NotificationType,
} from "../apis/notification/notification";
import NotificationCard from "../components/notification/NotificationCard";
import {
  getSectionTitle,
  NOTIFICATION_FILTERS,
} from "../components/notification/notificationMeta";

/** 알림 목록. 헤더 종 아이콘에서 들어온다. */
const NotificationsPage = () => {
  const navigate = useNavigate();
  const [filter, setFilter] = useState<NotificationType | undefined>();
  const [items, setItems] = useState<NotificationItem[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      try {
        setLoading(true);
        setErrorMessage("");
        const page = await getNotifications({ type: filter, size: 50 });
        if (!cancelled) {
          setItems(page.items);
          setUnreadCount(page.unreadCount);
        }
      } catch {
        if (!cancelled) setErrorMessage("알림을 불러오지 못했습니다.");
      } finally {
        if (!cancelled) setLoading(false);
      }
    };
    void load();
    return () => {
      cancelled = true;
    };
  }, [filter]);

  const sections = useMemo(() => {
    const groups = new Map<string, NotificationItem[]>();
    items.forEach((item) => {
      const title = getSectionTitle(item.createdAt);
      groups.set(title, [...(groups.get(title) ?? []), item]);
    });
    return [...groups.entries()];
  }, [items]);

  const markRead = (notificationId: number) => {
    setItems((prev) =>
      prev.map((item) =>
        item.notificationId === notificationId ? { ...item, read: true } : item,
      ),
    );
    setUnreadCount((count) => Math.max(0, count - 1));
  };

  const handleClick = (item: NotificationItem) => {
    if (!item.read) {
      markRead(item.notificationId);
      // 읽음 처리가 실패해도 다음에 목록을 열면 다시 안 읽음으로 보이므로 화면은 그대로 둔다
      readNotification(item.notificationId).catch(console.error);
    }
    const albumId = albumIdFromNotification(item);
    if (albumId) navigate(`/detail/${albumId}`);
  };

  const handleReadAll = async () => {
    if (unreadCount === 0) return;
    const previous = items;
    setItems((prev) => prev.map((item) => ({ ...item, read: true })));
    setUnreadCount(0);
    try {
      await readAllNotifications();
    } catch {
      setItems(previous);
      setUnreadCount(previous.filter((item) => !item.read).length);
      window.alert("알림을 읽음 처리하지 못했습니다.");
    }
  };

  const emptyMessage = errorMessage || "새 알림이 없어요.";

  return (
    <div className="flex min-h-dvh w-full flex-col bg-[#F5F5F5]">
      <header className="shrink-0 bg-white">
        <div className="flex h-14 items-center gap-3 px-4">
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="p-1"
            aria-label="뒤로 가기"
          >
            <img src={backArrow} alt="" className="h-6 w-6" />
          </button>
          <h1 className="flex-1 text-xl font-bold text-gray-900">알림</h1>
          <button
            type="button"
            onClick={() => void handleReadAll()}
            disabled={unreadCount === 0}
            className="text-sm text-gray-500 disabled:text-gray-300"
          >
            모두 읽음
          </button>
          <button
            type="button"
            onClick={() => navigate("/notification-settings")}
            className="flex h-9 w-9 items-center justify-center rounded-full hover:bg-gray-100"
            aria-label="알림 설정"
          >
            <img src={SettingIcon} alt="" className="h-[22px] w-[22px]" />
          </button>
        </div>
        <div className="scrollbar-hide flex gap-2 overflow-x-auto px-4 pb-3">
          {NOTIFICATION_FILTERS.map(({ label, type }) => {
            const active = filter === type;
            return (
              <button
                key={label}
                type="button"
                onClick={() => setFilter(type)}
                className={`shrink-0 rounded-full px-4 py-1.5 text-sm ${
                  active
                    ? "bg-[#ED732E] font-bold text-white"
                    : "bg-gray-100 text-gray-700"
                }`}
              >
                {label}
              </button>
            );
          })}
        </div>
      </header>

      <div className="scrollbar-hide flex-1 overflow-y-auto px-4 pb-8 pt-2">
        {loading ? (
          <p className="mt-3 rounded-2xl bg-white p-4 text-sm text-gray-500">
            알림을 불러오는 중...
          </p>
        ) : items.length === 0 ? (
          <p
            className={`mt-3 rounded-2xl bg-white p-4 text-sm ${
              errorMessage ? "text-red-600" : "text-gray-500"
            }`}
          >
            {emptyMessage}
          </p>
        ) : (
          sections.map(([title, sectionItems]) => (
            <section key={title}>
              <h2 className="mb-3 mt-4 text-sm font-semibold text-gray-500">
                {title}
              </h2>
              <div className="flex flex-col gap-3">
                {sectionItems.map((item) => (
                  <NotificationCard
                    key={item.notificationId}
                    item={item}
                    onClick={handleClick}
                  />
                ))}
              </div>
            </section>
          ))
        )}
      </div>
    </div>
  );
};

export default NotificationsPage;
