import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import { getUsedAlbums, type NewRelease, type UsedAlbum } from "../apis/aladin";
import { useNewReleases } from "../hooks/useNewReleases";
import { getHighQualityCoverUrl } from "../util/imageUtil";
import AiRecommendationCard from "../components/home/AiRecommendationCard";
import {
  ArtistNewsBanner,
  ArtistNewsSection,
} from "../components/home/ArtistNews";
import { ARTIST_NEWS_TYPES } from "../components/notification/notificationMeta";
import {
  albumIdFromNotification,
  getNotifications,
  readNotification,
  type NotificationItem,
} from "../apis/notification/notification";

/** 홈 '관심 아티스트 소식'에 보여줄 개수 */
const ARTIST_NEWS_LIMIT = 3;

const formatDate = (value: string) => value.replaceAll("-", ".");

const formatWon = (value: number) => `${value.toLocaleString("ko-KR")}원`;

type NewReleaseCardProps = {
  item: NewRelease;
  onClick: () => void;
};

const NewReleaseCard = ({ item, onClick }: NewReleaseCardProps) => {
  return (
    <article
      role="button"
      tabIndex={0}
      onClick={onClick}
      onKeyDown={(event) => {
        if (event.key === "Enter" || event.key === " ") {
          onClick();
        }
      }}
      className="min-w-[150px] w-[150px] bg-white rounded-2xl p-3 shadow-sm border border-gray-100 cursor-pointer"
    >
      <div className="flex items-center justify-between gap-2 text-[10px] font-semibold">
        <span className="bg-blue-100 text-blue-600 px-2 py-0.5 rounded-full">
          NEW
        </span>
        <span className="bg-gray-100 text-gray-600 px-2 py-0.5 rounded-full">
          {item.mediaType}
        </span>
      </div>
      <div className="w-full aspect-square rounded-xl mt-3 bg-gray-100 overflow-hidden">
        {item.coverImageUrl ? (
          <img
            src={getHighQualityCoverUrl(item.coverImageUrl)}
            alt={item.title}
            className="h-full w-full object-cover"
            loading="lazy"
          />
        ) : (
          <div className="h-full w-full bg-gray-100" />
        )}
      </div>
      <div className="mt-3">
        <p className="text-sm font-semibold text-gray-900 truncate">
          {item.title}
        </p>
        <p className="text-xs text-gray-500 truncate">{item.artistName}</p>
        <p className="text-[10px] text-gray-400 mt-1">
          {formatDate(item.releaseDate)}
        </p>
        <p className="text-sm font-semibold text-[#4C6FFF] mt-1">
          {formatWon(item.priceSales)}
        </p>
      </div>
    </article>
  );
};

type NewReleaseSectionProps = {
  items: NewRelease[];
  loading: boolean;
  error: string | null;
  onItemClick: (aladinItemId: number) => void;
  onViewAll: () => void;
};

const NewReleaseSection = ({
  items,
  loading,
  error,
  onItemClick,
  onViewAll,
}: NewReleaseSectionProps) => {
  return (
    <section className="w-full flex flex-col gap-3">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="text-[10px] font-semibold text-white bg-[#FFB347] px-2 py-0.5 rounded-full">
            NEW
          </span>
          <h2 className="text-lg font-semibold text-gray-900">
            새로 나온 음반
          </h2>
        </div>
        <button
          type="button"
          onClick={onViewAll}
          className="text-sm text-gray-400 cursor-pointer"
        >
          전체보기
        </button>
      </div>

      {loading && (
        <div className="flex gap-4 overflow-x-auto scrollbar-hide pb-2">
          {Array.from({ length: 3 }).map((_, index) => (
            <div
              key={index}
              className="min-w-[150px] w-[150px] h-[210px] bg-white rounded-2xl p-3 shadow-sm border border-gray-100 animate-pulse"
            >
              <div className="flex items-center justify-between">
                <div className="h-4 w-10 rounded-full bg-gray-100" />
                <div className="h-4 w-8 rounded-full bg-gray-100" />
              </div>
              <div className="w-full aspect-square rounded-xl mt-3 bg-gray-100" />
              <div className="h-4 w-full rounded bg-gray-100 mt-3" />
              <div className="h-3 w-16 rounded bg-gray-100 mt-2" />
              <div className="h-4 w-20 rounded bg-gray-100 mt-3" />
            </div>
          ))}
        </div>
      )}

      {!loading && error && (
        <div className="bg-white rounded-2xl p-4 text-sm text-gray-500 border border-gray-100">
          새 음반 목록을 불러오지 못했습니다.
        </div>
      )}

      {!loading && !error && items.length === 0 && (
        <div className="bg-white rounded-2xl p-4 text-sm text-gray-500 border border-gray-100">
          새로 나온 음반이 없습니다.
        </div>
      )}

      {!loading && !error && items.length > 0 && (
        <div className="flex gap-4 overflow-x-auto scrollbar-hide pb-2">
          {items.map((item) => (
            <NewReleaseCard
              key={item.newReleaseId}
              item={item}
              onClick={() => onItemClick(item.aladinItemId)}
            />
          ))}
        </div>
      )}
    </section>
  );
};

type UsedAlbumCardProps = {
  item: UsedAlbum;
  onClick: () => void;
};

const UsedAlbumCard = ({ item, onClick }: UsedAlbumCardProps) => {
  return (
    <article
      role="button"
      tabIndex={0}
      onClick={onClick}
      onKeyDown={(event) => {
        if (event.key === "Enter" || event.key === " ") {
          onClick();
        }
      }}
      className="min-w-[180px] w-[180px] bg-white rounded-2xl p-3 shadow-sm border border-gray-100 cursor-pointer"
    >
      <div className="flex items-center justify-between gap-2 text-[10px] font-semibold">
        <span className="bg-blue-100 text-blue-600 px-2 py-0.5 rounded-full">
          중고
        </span>
        <span className="bg-gray-100 text-gray-600 px-2 py-0.5 rounded-full">
          {item.mediaType}
        </span>
      </div>
      <div className="w-full aspect-square rounded-xl mt-3 bg-gray-100 overflow-hidden">
        {item.coverImageUrl ? (
          <img
            src={getHighQualityCoverUrl(item.coverImageUrl)}
            alt={item.title}
            className="h-full w-full object-cover"
            loading="lazy"
          />
        ) : (
          <div className="h-full w-full bg-gray-100" />
        )}
      </div>
      <div className="mt-3">
        <p className="text-sm font-semibold text-gray-900 truncate">
          {item.title}
        </p>
        <p className="text-xs text-gray-500 truncate">{item.artistName}</p>
        <p className="text-base font-semibold text-[#4C6FFF] mt-2">
          {formatWon(item.usedPrice)}
        </p>
      </div>
    </article>
  );
};

type UsedAlbumSectionProps = {
  items: UsedAlbum[];
  loading: boolean;
  error: string | null;
  onItemClick: (aladinItemId: number) => void;
  onViewAll: () => void;
};

const UsedAlbumSection = ({
  items,
  loading,
  error,
  onItemClick,
  onViewAll,
}: UsedAlbumSectionProps) => {
  return (
    <section className="w-full flex flex-col gap-3">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="text-base">💿</span>
          <h2 className="text-lg font-semibold text-gray-900">
            중고 거래 음반
          </h2>
        </div>
        <button
          type="button"
          onClick={onViewAll}
          className="text-sm text-gray-400 cursor-pointer"
        >
          더보기
        </button>
      </div>

      {loading && (
        <div className="flex gap-4 overflow-x-auto scrollbar-hide pb-2">
          {Array.from({ length: 3 }).map((_, index) => (
            <div
              key={index}
              className="min-w-[180px] w-[180px] h-[235px] bg-white rounded-2xl p-3 shadow-sm border border-gray-100 animate-pulse"
            >
              <div className="flex items-center justify-between">
                <div className="h-4 w-10 rounded-full bg-gray-100" />
                <div className="h-4 w-8 rounded-full bg-gray-100" />
              </div>
              <div className="w-full aspect-square rounded-xl mt-3 bg-gray-100" />
              <div className="h-4 w-full rounded bg-gray-100 mt-3" />
              <div className="h-3 w-20 rounded bg-gray-100 mt-2" />
              <div className="h-5 w-24 rounded bg-gray-100 mt-3" />
            </div>
          ))}
        </div>
      )}

      {!loading && error && (
        <div className="bg-white rounded-2xl p-4 text-sm text-gray-500 border border-gray-100">
          중고 음반 목록을 불러오지 못했습니다.
        </div>
      )}

      {!loading && !error && items.length === 0 && (
        <div className="bg-white rounded-2xl p-4 text-sm text-gray-500 border border-gray-100">
          중고 거래 음반이 없습니다.
        </div>
      )}

      {!loading && !error && items.length > 0 && (
        <div className="flex gap-4 overflow-x-auto scrollbar-hide pb-2">
          {items.map((item) => (
            <UsedAlbumCard
              key={item.aladinItemId}
              item={item}
              onClick={() => onItemClick(item.aladinItemId)}
            />
          ))}
        </div>
      )}
    </section>
  );
};

const HomePage = () => {
  const navigate = useNavigate();
  const {
    items: newReleases,
    loading: newReleasesLoading,
    error: newReleasesError,
  } = useNewReleases(20);
  const [usedAlbums, setUsedAlbums] = useState<UsedAlbum[]>([]);
  const [usedAlbumsLoading, setUsedAlbumsLoading] = useState(true);
  const [usedAlbumsError, setUsedAlbumsError] = useState<string | null>(null);

  useEffect(() => {
    let ignore = false;

    const loadUsedAlbums = async () => {
      try {
        setUsedAlbumsLoading(true);
        setUsedAlbumsError(null);

        const data = await getUsedAlbums({ page: 0, size: 20 });

        if (!ignore) {
          setUsedAlbums(data.items);
        }
      } catch {
        if (!ignore) {
          setUsedAlbumsError("Failed to load used albums");
        }
      } finally {
        if (!ignore) {
          setUsedAlbumsLoading(false);
        }
      }
    };

    void loadUsedAlbums();

    return () => {
      ignore = true;
    };
  }, []);

  const [newsItems, setNewsItems] = useState<NotificationItem[]>([]);
  const [newsLoading, setNewsLoading] = useState(true);
  const [newsFailed, setNewsFailed] = useState(false);

  useEffect(() => {
    let ignore = false;
    getNotifications({ size: 20 })
      .then((page) => {
        if (!ignore) setNewsItems(page.items);
      })
      .catch(() => {
        if (!ignore) setNewsFailed(true);
      })
      .finally(() => {
        if (!ignore) setNewsLoading(false);
      });
    return () => {
      ignore = true;
    };
  }, []);

  // 관심 아티스트 소식 = 알림 중 신보·예약판매. 배너는 그중 안 읽은 가장 최근 것.
  const artistNews = newsItems.filter((item) =>
    ARTIST_NEWS_TYPES.includes(item.type),
  );
  const bannerItem = artistNews.find((item) => !item.read);

  const openNews = (item: NotificationItem) => {
    if (!item.read) {
      setNewsItems((prev) =>
        prev.map((news) =>
          news.notificationId === item.notificationId
            ? { ...news, read: true }
            : news,
        ),
      );
      readNotification(item.notificationId).catch(console.error);
    }
    const albumId = albumIdFromNotification(item);
    navigate(albumId ? `/detail/${albumId}` : "/notifications");
  };

  return (
    <main className="flex-1 w-full overflow-y-auto scrollbar-hide bg-[#F5F5F5]">
      <div className="px-4 pb-8 pt-4 flex flex-col gap-6">
        {bannerItem && (
          <ArtistNewsBanner item={bannerItem} onClick={openNews} />
        )}

        <AiRecommendationCard
          onAlbumClick={(albumId) => navigate(`/detail/${albumId}`)}
          onOpen={(initialMessage) =>
            navigate("/ai-chat", {
              state: initialMessage ? { initialMessage } : undefined,
            })
          }
        />

        <NewReleaseSection
          items={newReleases}
          loading={newReleasesLoading}
          error={newReleasesError}
          onItemClick={(aladinItemId) => navigate(`/detail/${aladinItemId}`)}
          onViewAll={() => navigate("/new-releases")}
        />

        <UsedAlbumSection
          items={usedAlbums}
          loading={usedAlbumsLoading}
          error={usedAlbumsError}
          onItemClick={(aladinItemId) => navigate(`/detail/${aladinItemId}`)}
          onViewAll={() => navigate("/used-albums")}
        />

        <ArtistNewsSection
          items={artistNews.slice(0, ARTIST_NEWS_LIMIT)}
          loading={newsLoading}
          failed={newsFailed}
          onClick={openNews}
        />
      </div>
    </main>
  );
};

export default HomePage;
