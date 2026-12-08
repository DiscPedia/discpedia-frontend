import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useGoBack } from "../hooks/useGoBack";

import trashIcon from "../assets/trashCan.svg";
import writeIcon from "../assets/write.svg";

import { getMyReviews, type MyReviewItem } from "../apis/mypage/myreview";
import { deleteReview } from "../apis/review";
import { StarRow } from "../components/common/StarRow";
import { getHighQualityCoverUrl } from "../util/imageUtil";
import PageHeader from "../components/common/PageHeader";
import { Skeleton, SkeletonGroup } from "../components/common/Skeleton";
import EmptyState from "../components/common/EmptyState";
import { PencilIcon } from "../components/common/icons";

const MyReviewPage = () => {
  const [items, setItems] = useState<MyReviewItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");
  const navigate = useNavigate();
  const goBack = useGoBack("/myPage");

  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      try {
        setLoading(true);
        setErrorMessage("");
        const page = await getMyReviews({ page: 0, size: 50 });
        if (!cancelled) setItems(page.items);
      } catch {
        if (!cancelled) setErrorMessage("리뷰를 불러오지 못했습니다.");
      } finally {
        if (!cancelled) setLoading(false);
      }
    };
    void load();
    return () => {
      cancelled = true;
    };
  }, []);

  const handleEditReview = (item: MyReviewItem) => {
    navigate(`/review/edit/${item.reviewId}`, {
      state: {
        album: {
          aladinItemId: item.album.albumId,
          title: item.album.albumName,
          artistName: item.album.artistName,
          coverImageUrl: item.album.coverImageUrl,
        },
        review: {
          reviewId: item.reviewId,
          rating: item.rating,
          content: item.content,
        },
        returnTo: "/myReview",
      },
    });
  };

  const handleDeleteReview = async (item: MyReviewItem) => {
    const ok = window.confirm("리뷰를 삭제하시겠습니까?");
    if (!ok) return;

    try {
      await deleteReview(item.reviewId);
      setItems((prev) =>
        prev.filter((review) => review.reviewId !== item.reviewId),
      );
    } catch {
      window.alert("리뷰 삭제에 실패했습니다.");
    }
  };

  return (
    <div className="flex min-h-dvh w-full flex-col bg-page">
      <PageHeader title="내 리뷰 모아보기" onBack={goBack} />
      <div className="flex-1 overflow-y-auto scrollbar-hide px-4 pb-8 pt-3">
        {loading && (
          <SkeletonGroup className="flex flex-col gap-3">
            {[0, 1, 2].map((key) => (
              <div
                key={key}
                className="rounded-[18px] border border-gray-200 bg-white p-4"
              >
                <div className="flex gap-3">
                  <Skeleton className="h-[72px] w-[72px] shrink-0 rounded-xl" />
                  <div className="flex-1 space-y-2 pt-1">
                    <Skeleton className="h-4 w-3/5" />
                    <Skeleton className="h-3.5 w-2/5" />
                  </div>
                </div>
                <Skeleton className="mt-3 h-20 w-full rounded-xl" />
              </div>
            ))}
          </SkeletonGroup>
        )}
        {!loading && errorMessage && (
          <div className="rounded-2xl border border-red-200 bg-white p-4 text-sm text-red-600 shadow-sm shadow-gray-200/50">
            {errorMessage}
          </div>
        )}
        {!loading && !errorMessage && items.length === 0 && (
          <EmptyState
            icon={<PencilIcon />}
            title="아직 쓴 리뷰가 없어요"
            description="들은 음반에 별점과 리뷰를 남겨 보세요."
            actionLabel="음반 찾기"
            onAction={() => navigate("/search")}
          />
        )}
        {!loading &&
          !errorMessage &&
          items.map((item) => (
            <article
              key={item.reviewId}
              className="mb-3 rounded-[18px] border border-gray-200 bg-white p-4 shadow-sm shadow-gray-200/50 last:mb-0"
            >
              <div className="flex gap-3">
                <img
                  src={getHighQualityCoverUrl(item.album.coverImageUrl)}
                  alt=""
                  className="h-[72px] w-[72px] shrink-0 rounded-xl object-cover"
                />
                <div className="min-w-0 flex-1 pt-0.5">
                  <p className="truncate font-semibold text-gray-900">
                    {item.album.albumName}
                  </p>
                  <p className="mt-0.5 truncate text-sm text-gray-500">
                    {item.album.artistName}
                  </p>
                </div>
                <div className="flex shrink-0 gap-1 self-start pt-0.5">
                  <button
                    type="button"
                    onClick={() => handleEditReview(item)}
                    className="rounded-lg p-1.5 text-gray-600 hover:bg-gray-100"
                    aria-label="리뷰 수정"
                  >
                    <img src={writeIcon} alt="" className="h-5 w-5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDeleteReview(item)}
                    className="rounded-lg p-1.5 text-gray-600 hover:bg-gray-100"
                    aria-label="리뷰 삭제"
                  >
                    <img src={trashIcon} alt="" className="h-5 w-5" />
                  </button>
                </div>
              </div>
              {item.hidden && (
                <div className="mt-3 rounded-xl border border-red-100 bg-red-50 px-3 py-2">
                  <span className="inline-block rounded-full bg-red-500 px-2 py-0.5 text-[11px] font-bold text-white">
                    신고된 리뷰
                  </span>
                  <p className="mt-1 text-xs leading-relaxed text-red-700">
                    신고가 쌓여 다른 사용자에게 보이지 않아요. 삭제하면 이
                    음반에 리뷰를 다시 쓸 수 있어요.
                  </p>
                </div>
              )}
              <div className="mt-3 rounded-xl bg-[#f9f9f9] p-3">
                <div className="mb-2 flex items-center gap-3">
                  <StarRow rating={item.rating} />
                  <time
                    dateTime={item.reviewDate.replace(/\./g, "-")}
                    className="shrink-0 text-xs text-gray-500"
                  >
                    {item.reviewDate}
                  </time>
                </div>
                <p className="whitespace-pre-wrap text-sm leading-relaxed text-gray-900">
                  {item.content}
                </p>
              </div>
            </article>
          ))}
      </div>
    </div>
  );
};

export default MyReviewPage;
