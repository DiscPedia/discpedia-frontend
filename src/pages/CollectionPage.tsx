import { useEffect, useMemo, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import {
  getCollectionItems,
  getCollectionSummary,
  type CollectionItem,
} from "../apis/collection/collection";
import { getHighQualityCoverUrl } from "../util/imageUtil";
import { Skeleton, SkeletonGroup } from "../components/common/Skeleton";
import EmptyState from "../components/common/EmptyState";
import { DiscIcon, HeartIcon } from "../components/common/icons";

type FilterTab = "ALL" | "LP" | "CD" | "WISHLIST";

/** 탭별 빈 화면 문구. 없다는 말로 끝내지 않고 다음에 할 일을 알려 준다. */
const emptyCopy: Record<FilterTab, { title: string; description: string }> = {
  ALL: {
    title: "첫 음반을 등록해 보세요",
    description:
      "가지고 있는 LP·CD를 등록하면 컬렉션의 가치와 장르 분포를 볼 수 있어요.",
  },
  LP: {
    title: "등록한 LP가 없어요",
    description: "음반을 찾아 내 컬렉션에 추가해 보세요.",
  },
  CD: {
    title: "등록한 CD가 없어요",
    description: "음반을 찾아 내 컬렉션에 추가해 보세요.",
  },
  WISHLIST: {
    title: "위시리스트가 비어 있어요",
    description: "갖고 싶은 음반의 상세 화면에서 하트를 누르면 여기에 담겨요.",
  },
};

const formatWon = (value: number) => `₩${value.toLocaleString("ko-KR")}`;

const CollectionPage = () => {
  const [searchParams] = useSearchParams();
  const initialTab =
    searchParams.get("tab") === "WISHLIST" ? "WISHLIST" : "ALL";
  const [summaryValue, setSummaryValue] = useState(0);
  const [counts, setCounts] = useState({ lp: 0, cd: 0, wishlist: 0 });
  // 요약을 받기 전에는 0을 보여 주지 않고 자리 표시를 그린다.
  const [summaryLoaded, setSummaryLoaded] = useState(false);
  const [activeTab, setActiveTab] = useState<FilterTab>(initialTab);
  const [items, setItems] = useState<CollectionItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");
  const navigate = useNavigate();

  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      try {
        setLoading(true);
        setErrorMessage("");
        const summary = await getCollectionSummary();
        if (!cancelled) {
          setSummaryValue(summary.totalValue);
          setCounts({
            lp: summary.counts.lp,
            cd: summary.counts.cd,
            wishlist: summary.counts.wishlist,
          });
          setSummaryLoaded(true);
        }
      } catch {
        if (!cancelled) {
          setErrorMessage("컬렉션 요약 정보를 불러오지 못했습니다.");
          setSummaryLoaded(true);
        }
      }
    };
    void load();
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    let cancelled = false;
    const loadList = async () => {
      try {
        setLoading(true);
        setErrorMessage("");
        const params =
          activeTab === "LP"
            ? {
                mediaType: "LP" as const,
                status: "OWNED" as const,
                page: 0,
                size: 50,
              }
            : activeTab === "CD"
              ? {
                  mediaType: "CD" as const,
                  status: "OWNED" as const,
                  page: 0,
                  size: 50,
                }
              : activeTab === "WISHLIST"
                ? { status: "WISHLIST" as const, page: 0, size: 50 }
                : { page: 0, size: 50 };
        const pageData = await getCollectionItems(params);
        if (!cancelled) setItems(pageData.items);
      } catch {
        if (!cancelled) {
          setErrorMessage("컬렉션 목록을 불러오지 못했습니다.");
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    };
    void loadList();
    return () => {
      cancelled = true;
    };
  }, [activeTab]);

  const topCountCards = useMemo(
    () => [
      { key: "LP", label: "LP", value: counts.lp, bg: "bg-[#DCE9F7]" },
      { key: "CD", label: "CD", value: counts.cd, bg: "bg-[#DDEFE6]" },
      {
        key: "WISHLIST",
        label: "위시리스트",
        value: counts.wishlist,
        bg: "bg-[#EFE8C8]",
      },
    ],
    [counts],
  );
  return (
    <div className="relative w-full flex-1 overflow-y-auto scrollbar-hide bg-page px-4 pb-24 pt-3">
      <section className="rounded-2xl bg-[#EBEDF0] p-4">
        <p className="text-sm font-semibold text-gray-700">내 컬렉션 총 가치</p>
        {summaryLoaded ? (
          <p className="mt-1 text-4xl font-black tracking-tight text-gray-900">
            {formatWon(summaryValue)}
          </p>
        ) : (
          <SkeletonGroup className="mt-1 flex h-10 items-center">
            <Skeleton className="h-8 w-44 bg-black/10" />
          </SkeletonGroup>
        )}
      </section>
      <div className="mt-3 grid grid-cols-3 gap-2">
        {topCountCards.map((card) => (
          <div
            key={card.key}
            className={`rounded-2xl border border-gray-200 py-3 text-center ${card.bg}`}
          >
            {summaryLoaded ? (
              <p className="text-3xl font-bold text-gray-900">{card.value}</p>
            ) : (
              <div className="flex h-9 items-center justify-center">
                <Skeleton className="h-7 w-8 bg-black/10" />
              </div>
            )}
            <p className="mt-1 text-[11px] text-gray-600">{card.label}</p>
          </div>
        ))}
      </div>
      <div className="mt-3 flex gap-2">
        {[
          { key: "ALL", label: "전체" },
          { key: "LP", label: "LP" },
          { key: "CD", label: "CD" },
          { key: "WISHLIST", label: "위시리스트" },
        ].map((tab) => {
          const active = activeTab === tab.key;
          return (
            <button
              key={tab.key}
              type="button"
              onClick={() => setActiveTab(tab.key as FilterTab)}
              className={`rounded-full px-4 py-1.5 text-xs font-semibold transition-colors ${
                active ? "bg-brand text-white" : "bg-[#D9DDE3] text-gray-700"
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>
      <section className="mt-3 grid grid-cols-2 gap-3">
        {loading && (
          <SkeletonGroup className="col-span-2 grid grid-cols-2 gap-3">
            {[0, 1, 2, 3].map((key) => (
              <div
                key={key}
                className="rounded-2xl border border-gray-200 bg-white p-3"
              >
                <Skeleton className="aspect-square w-full rounded-xl" />
                <Skeleton className="mt-3 h-4 w-4/5" />
                <Skeleton className="mt-2 h-3 w-1/2" />
                <Skeleton className="mt-2 h-3 w-1/3" />
                <Skeleton className="mt-3 h-3.5 w-2/3" />
              </div>
            ))}
          </SkeletonGroup>
        )}
        {!loading && errorMessage && (
          <div className="col-span-2 rounded-2xl border border-red-200 bg-white p-4 text-sm text-red-600">
            {errorMessage}
          </div>
        )}
        {!loading && !errorMessage && items.length === 0 && (
          <EmptyState
            className="col-span-2"
            icon={activeTab === "WISHLIST" ? <HeartIcon /> : <DiscIcon />}
            {...emptyCopy[activeTab]}
            actionLabel="음반 찾기"
            onAction={() => navigate("/search")}
          />
        )}
        {!loading &&
          !errorMessage &&
          items.map((item) => (
            <button
              type="button"
              key={item.collectionItemId}
              onClick={() => navigate(`/collection/${item.collectionItemId}`)}
              className="rounded-2xl border border-gray-200 bg-white p-3 text-left shadow-sm shadow-gray-200/50"
            >
              <div className="flex flex-col gap-3">
                <img
                  src={getHighQualityCoverUrl(item.album.coverImageUrl)}
                  alt=""
                  className="aspect-square w-full rounded-xl bg-gray-100 object-cover"
                  loading="lazy"
                />
                <div className="min-w-0">
                  <p className="line-clamp-2 text-sm font-semibold text-gray-900">
                    {item.album.title}
                  </p>
                  <p className="mt-1 truncate text-xs text-gray-500">
                    {item.album.artistName}
                  </p>
                  <p className="mt-1 text-[11px] text-gray-400">
                    {item.album.releaseDate?.replaceAll("-", ".")}
                  </p>
                  {item.status === "WISHLIST" ? (
                    <span className="mt-2 inline-block rounded-full bg-[#EFE8C8] px-2 py-0.5 text-[11px] font-semibold text-[#7A5D00]">
                      위시리스트
                    </span>
                  ) : (
                    <p className="mt-2 text-xs font-semibold text-gray-900 tabular-nums">
                      <span className="font-normal text-gray-500">추정가</span>{" "}
                      {formatWon(
                        item.currentEstimatedPrice ?? item.album.listPrice,
                      )}
                    </p>
                  )}
                </div>
              </div>
            </button>
          ))}
      </section>
    </div>
  );
};

export default CollectionPage;
