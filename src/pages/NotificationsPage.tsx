import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";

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
import { useGoBack } from "../hooks/useGoBack";
import PageHeader, { HeaderAction } from "../components/common/PageHeader";
import {
  MediaRowSkeleton,
  Skeleton,
  SkeletonGroup,
} from "../components/common/Skeleton";
import EmptyState from "../components/common/EmptyState";
import { BellIcon } from "../components/common/icons";

/** 알림 목록. 헤더 종 아이콘에서 들어온다. */
const NotificationsPage = () => {
  const navigate = useNavigate();
  const goBack = useGoBack();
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

  return (
    <div className="flex min-h-dvh w-full flex-col bg-page">
      <PageHeader
        title="알림"
        onBack={goBack}
        right={
          <HeaderAction
            onClick={() => void handleReadAll()}
            disabled={unreadCount === 0}
          >
            모두 읽음
          </HeaderAction>
        }
      >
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
                    ? "bg-brand font-bold text-white"
                    : "bg-gray-100 text-gray-700"
                }`}
              >
                {label}
              </button>
            );
          })}
        </div>
      </PageHeader>

      <div className="scrollbar-hide flex-1 overflow-y-auto px-4 pb-8 pt-2">
        {loading ? (
          <SkeletonGroup className="mt-3 flex flex-col gap-3">
            <Skeleton className="mb-1 h-4 w-10" />
            <MediaRowSkeleton lines={3} />
            <MediaRowSkeleton lines={3} />
            <MediaRowSkeleton lines={3} />
          </SkeletonGroup>
        ) : items.length === 0 && errorMessage ? (
          <p className="mt-3 rounded-2xl bg-white p-4 text-sm text-red-600">
            {errorMessage}
          </p>
        ) : items.length === 0 ? (
          <EmptyState
            className="mt-3"
            icon={<BellIcon />}
            title={filter ? "이 종류의 알림이 없어요" : "새 알림이 없어요"}
            description="관심 아티스트의 신보·예약판매 소식이 생기면 여기에 알려 드려요."
            actionLabel="관심 아티스트 관리"
            onAction={() => navigate("/recommand")}
          />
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
