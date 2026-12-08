import { useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

import { getAlbumDetail, type AlbumDetail } from "../apis/aladin";
import {
  createCollection,
  deleteWishlist,
  getCollectionAlbumAladinItemId,
  getCollectionItems,
} from "../apis/collection/collection";
import {
  getAlbumReviews,
  deleteReview,
  likeReview,
  reportReview,
  unlikeReview,
  type ReviewItem,
  type ReviewReportReason,
  type ReviewSort,
} from "../apis/review";
import AlbumHero from "../components/detail/AlbumHero";
import BottomCTA from "../components/detail/BottomCTA";
import DetailHeader from "../components/detail/DetailHeader";
import PriceInfo from "../components/detail/PriceInfo";
import ProductInfo from "../components/detail/ProductInfo";
import ReviewList from "../components/detail/ReviewList";
import ReviewReportDialog from "../components/detail/ReviewReportDialog";
import ReviewSummary from "../components/detail/ReviewSummary";
import SpecList from "../components/detail/SpecList";
import { getMe } from "../apis/mypage/mypage";
import {
  findMyReviewForAlbum,
  type MyReviewItem,
} from "../apis/mypage/myreview";
import { ApiError } from "../apis/auth/ApiService";
import { useGoBack } from "../hooks/useGoBack";
import Spinner from "../components/common/Spinner";

const formatDate = (value: string) => value.replaceAll("-", ".");

const formatWon = (value: number) => `${value.toLocaleString("ko-KR")}원`;

const toReviewDistribution = (
  ratingDistribution: Record<string, number> = {},
) => {
  const total = Object.values(ratingDistribution).reduce(
    (sum, count) => sum + count,
    0,
  );

  return [5, 4, 3, 2, 1].map((score) => {
    const count = ratingDistribution[String(score)] ?? 0;
    const percent = total > 0 ? Math.round((count / total) * 100) : 0;

    return { score, percent };
  });
};

const DetailPage = () => {
  const navigate = useNavigate();
  const goBack = useGoBack();
  const { id } = useParams();
  const aladinItemId = Number(id);
  const invalidAlbumId = !Number.isFinite(aladinItemId);
  const [album, setAlbum] = useState<AlbumDetail | null>(null);
  const [reviews, setReviews] = useState<ReviewItem[]>([]);
  const [loading, setLoading] = useState(true);
  // 상세 정보를 못 불러왔을 때의 에러. ApiError면 화면에 상태 코드를 보여준다.
  const [loadError, setLoadError] = useState<unknown>(null);
  // "다시 시도"를 누를 때마다 올려서 상세 정보를 다시 불러온다.
  const [reloadCount, setReloadCount] = useState(0);
  const [reviewsLoading, setReviewsLoading] = useState(true);
  const [reviewsError, setReviewsError] = useState<string | null>(null);
  const [isWishlisted, setIsWishlisted] = useState(false);
  const [wishlistAlbumId, setWishlistAlbumId] = useState<number | null>(null);
  const [wishlistLoading, setWishlistLoading] = useState(false);
  const [currentUserId, setCurrentUserId] = useState<string | null>(null);
  const [reviewSort, setReviewSort] = useState<ReviewSort>("LATEST");
  // 이 앨범에 내가 쓴 리뷰. 있으면 '리뷰 작성하기' 대신 '리뷰 수정하기'로 이 리뷰를 고친다.
  const [myReview, setMyReview] = useState<MyReviewItem | null>(null);

  useEffect(() => {
    if (invalidAlbumId) return;
    let ignore = false;
    findMyReviewForAlbum(aladinItemId)
      .then((found) => {
        if (!ignore) setMyReview(found);
      })
      .catch(() => {
        // 못 찾아도 상세 화면은 그대로 쓰고, 작성하기 버튼으로 둔다
        if (!ignore) setMyReview(null);
      });
    return () => {
      ignore = true;
    };
  }, [aladinItemId, invalidAlbumId, reloadCount]);

  useEffect(() => {
    if (invalidAlbumId) {
      return;
    }

    let ignore = false;

    const loadAlbum = async () => {
      try {
        setLoading(true);
        setLoadError(null);

        const [albumData, wishlistData, meData] = await Promise.all([
          getAlbumDetail(aladinItemId),
          getCollectionItems({
            status: "WISHLIST",
            page: 0,
            size: 100,
          }),
          getMe(),
        ]);

        if (!ignore) {
          // 컬렉션 응답의 앨범에는 albumId가 없고 aladinItemId만 온다
          const wishlistItem = wishlistData.items.find(
            (item) =>
              getCollectionAlbumAladinItemId(item.album) ===
              albumData.aladinItemId,
          );
          setAlbum(albumData);
          setIsWishlisted(Boolean(wishlistItem));
          setWishlistAlbumId(
            wishlistItem
              ? getCollectionAlbumAladinItemId(wishlistItem.album)
              : null,
          );
          setCurrentUserId(meData.subject);
        }
      } catch (loadFailure) {
        if (!ignore) {
          setLoadError(loadFailure);
        }
      } finally {
        if (!ignore) {
          setLoading(false);
        }
      }
    };

    void loadAlbum();

    return () => {
      ignore = true;
    };
  }, [aladinItemId, invalidAlbumId, reloadCount]);

  useEffect(() => {
    if (invalidAlbumId) {
      return;
    }

    let ignore = false;

    const loadReviews = async () => {
      try {
        setReviewsLoading(true);
        setReviewsError(null);

        const reviewData = await getAlbumReviews(aladinItemId, {
          sort: reviewSort,
          page: 0,
          size: 20,
        });

        if (!ignore) {
          setReviews(reviewData.items);
        }
      } catch {
        if (!ignore) {
          setReviewsError("Failed to load reviews");
        }
      } finally {
        if (!ignore) {
          setReviewsLoading(false);
        }
      }
    };

    void loadReviews();

    return () => {
      ignore = true;
    };
  }, [aladinItemId, invalidAlbumId, reviewSort]);

  const specItems = useMemo(() => {
    if (!album) return [];

    return [
      album.description,
      album.publisher ? `출판사: ${album.publisher}` : undefined,
      album.categoryName ? `카테고리: ${album.categoryName}` : undefined,
      album.isbn13 ? `ISBN13: ${album.isbn13}` : undefined,
      album.stockStatus ? `재고 상태: ${album.stockStatus}` : undefined,
    ].filter((item): item is string => Boolean(item));
  }, [album]);

  const handleAddCollection = () => {
    if (!album) return;

    navigate(`/collection/add/${album.aladinItemId}`, {
      state: {
        record: {
          id: album.aladinItemId,
          label: "NEW",
          format: album.mediaType,
          title: album.title,
          subtitle: album.artistName,
          date: formatDate(album.releaseDate),
          coverImageUrl: album.coverImageUrl,
        },
      },
    });
  };

  const handleWriteReview = () => {
    if (!album) return;

    if (myReview) {
      navigate(`/review/edit/${myReview.reviewId}`, {
        state: {
          album,
          review: {
            reviewId: myReview.reviewId,
            rating: myReview.rating,
            content: myReview.content,
          },
          returnTo: `/detail/${album.aladinItemId}`,
        },
      });
      return;
    }

    navigate(`/review/write/${album.aladinItemId}`, {
      state: {
        album,
      },
    });
  };

  const handleOpenProductUrl = () => {
    if (!album?.productUrl) return;

    window.open(album.productUrl, "_blank", "noopener,noreferrer");
  };

  const handleToggleWishlist = async () => {
    // 하트를 누르면 바로 등록·취소한다. 채워진 빨간 하트로 등록 상태를 보여준다.
    if (!album || wishlistLoading) return;

    const previousIsWishlisted = isWishlisted;
    const previousWishlistAlbumId = wishlistAlbumId;

    try {
      setWishlistLoading(true);
      setIsWishlisted(!isWishlisted);

      if (isWishlisted) {
        await deleteWishlist(wishlistAlbumId ?? album.aladinItemId);
        setWishlistAlbumId(null);
      } else {
        await createCollection({
          aladinItemId: album.aladinItemId,
          status: "WISHLIST",
          condition: "NEW",
          purchasePrice: album.priceSales,
        });
        setWishlistAlbumId(album.aladinItemId);
      }
    } catch {
      setIsWishlisted(previousIsWishlisted);
      setWishlistAlbumId(previousWishlistAlbumId);
      window.alert(
        previousIsWishlisted
          ? "위시리스트 삭제에 실패했습니다."
          : "위시리스트 등록에 실패했습니다.",
      );
    } finally {
      setWishlistLoading(false);
    }
  };

  const handleToggleLike = async (review: ReviewItem) => {
    setReviews((prev) =>
      prev.map((item) =>
        item.reviewId === review.reviewId
          ? {
              ...item,
              likedByMe: !item.likedByMe,
              likeCount: item.likedByMe
                ? Math.max(0, item.likeCount - 1)
                : item.likeCount + 1,
            }
          : item,
      ),
    );

    try {
      const data = review.likedByMe
        ? await unlikeReview(review.reviewId)
        : await likeReview(review.reviewId);

      setReviews((prev) =>
        prev.map((item) =>
          item.reviewId === data.reviewId
            ? {
                ...item,
                likeCount: data.likeCount,
                likedByMe: data.likedByMe,
              }
            : item,
        ),
      );
    } catch {
      setReviews((prev) =>
        prev.map((item) => (item.reviewId === review.reviewId ? review : item)),
      );
      window.alert("좋아요 처리에 실패했습니다.");
    }
  };

  const handleEditReview = (review: ReviewItem) => {
    if (!album) return;

    navigate(`/review/edit/${review.reviewId}`, {
      state: {
        album,
        review,
        returnTo: `/detail/${album.aladinItemId}`,
      },
    });
  };

  const [reportTarget, setReportTarget] = useState<ReviewItem | null>(null);
  const [reporting, setReporting] = useState(false);

  const handleReportReview = async (
    reason: ReviewReportReason,
    detail: string,
  ) => {
    if (!reportTarget || reporting) return;
    try {
      setReporting(true);
      await reportReview(reportTarget.reviewId, reason, detail);
      // 신고한 리뷰는 서버도 내 목록에서 빼므로 화면에서도 바로 숨긴다
      setReviews((prev) =>
        prev.filter((item) => item.reviewId !== reportTarget.reviewId),
      );
      setReportTarget(null);
      window.alert("신고가 접수됐어요. 검토 후 조치할게요.");
    } catch (error) {
      if (
        error instanceof ApiError &&
        error.errorCode === "CANNOT_REPORT_OWN_REVIEW"
      ) {
        window.alert("내 리뷰는 신고할 수 없어요.");
      } else if (error instanceof ApiError && error.status === 404) {
        window.alert("이미 삭제된 리뷰예요.");
        setReviews((prev) =>
          prev.filter((item) => item.reviewId !== reportTarget.reviewId),
        );
        setReportTarget(null);
      } else {
        window.alert("신고에 실패했습니다. 잠시 후 다시 시도해 주세요.");
      }
    } finally {
      setReporting(false);
    }
  };

  const handleDeleteReview = async (review: ReviewItem) => {
    if (!album) return;

    const ok = window.confirm("리뷰를 삭제하시겠습니까?");
    if (!ok) return;

    try {
      await deleteReview(review.reviewId);
      setReviews((prev) =>
        prev.filter((item) => item.reviewId !== review.reviewId),
      );
      navigate(`/detail/${album.aladinItemId}`, { replace: true });
    } catch {
      window.alert("리뷰 삭제에 실패했습니다.");
    }
  };

  if (invalidAlbumId || loadError) {
    const status = loadError instanceof ApiError ? loadError.status : undefined;

    return (
      <main className="flex-1 w-full bg-page">
        <DetailHeader onBack={() => goBack()} />
        <div className="flex flex-col items-center px-5 pt-20 text-center">
          <p className="text-sm text-gray-500">
            음반 상세 정보를 불러오지 못했습니다.
          </p>
          {status !== undefined && (
            <p className="mt-1 text-xs text-gray-400">오류 코드 {status}</p>
          )}
          {/* 잘못된 주소(id)는 다시 불러와도 같으므로 재시도 버튼을 두지 않는다 */}
          {!invalidAlbumId && (
            <button
              type="button"
              onClick={() => setReloadCount((count) => count + 1)}
              disabled={loading}
              aria-busy={loading || undefined}
              className="mt-5 flex h-10 items-center justify-center gap-2 rounded-2xl bg-black px-5 text-sm font-semibold text-white disabled:cursor-progress"
            >
              {loading && <Spinner />}
              다시 시도
            </button>
          )}
        </div>
      </main>
    );
  }

  if (loading) {
    return (
      <main className="flex-1 w-full bg-page pb-24">
        <div className="relative">
          <section className="relative w-full h-70 bg-linear-to-b from-[#DCD0F1] to-[#F4F1FA] flex items-center justify-center">
            <div className="w-37.5 h-37.5 rounded-2xl bg-white/60 shadow-xl animate-pulse" />
          </section>
          <DetailHeader onBack={() => goBack()} />
        </div>
        <section className="bg-white rounded-t-3xl px-5 pt-5 pb-5 -mt-6 relative z-10">
          <div className="h-4 w-32 rounded bg-gray-100 animate-pulse" />
          <div className="h-6 w-56 rounded bg-gray-100 animate-pulse mt-4" />
          <div className="h-4 w-28 rounded bg-gray-100 animate-pulse mt-3" />
        </section>
      </main>
    );
  }

  if (!album) {
    return (
      <main className="flex-1 w-full bg-page">
        <DetailHeader onBack={() => goBack()} />
        <div className="px-5 pt-20 text-center text-sm text-gray-500">
          음반 상세 정보를 불러오지 못했습니다.
        </div>
      </main>
    );
  }

  const reviewSummary = album.reviewSummary;
  const rating = reviewSummary?.averageRating ?? 0;
  const ratingCount = reviewSummary?.ratingCount ?? 0;
  const reviewDistribution = toReviewDistribution(
    reviewSummary?.ratingDistribution,
  );

  return (
    <main className="flex-1 w-full bg-page pb-24">
      <div className="relative">
        <AlbumHero coverAlt={album.title} coverImageUrl={album.coverImageUrl} />
        <DetailHeader
          onBack={() => goBack()}
          onLike={handleToggleWishlist}
          onShare={handleOpenProductUrl}
          liked={isWishlisted}
        />
      </div>

      <ProductInfo
        status={album.stockStatus || "NEW"}
        format={album.mediaType}
        genre={album.categoryName}
        title={album.title}
        artist={album.artistName}
      />
      <PriceInfo
        releaseDate={formatDate(album.releaseDate)}
        originalPrice={formatWon(album.priceStandard)}
        price={formatWon(album.priceSales)}
      />
      <SpecList items={specItems} />
      <ReviewSummary
        rating={rating}
        totalReviews={ratingCount}
        distribution={reviewDistribution}
        hasMyReview={Boolean(myReview)}
        onWriteReview={handleWriteReview}
      />
      <ReviewList
        items={reviews}
        sort={reviewSort}
        currentUserId={currentUserId}
        loading={reviewsLoading}
        error={reviewsError}
        onSortChange={setReviewSort}
        onToggleLike={handleToggleLike}
        onEdit={handleEditReview}
        onDelete={handleDeleteReview}
        onReport={setReportTarget}
      />
      <ReviewReportDialog
        open={reportTarget !== null}
        submitting={reporting}
        onClose={() => setReportTarget(null)}
        onSubmit={handleReportReview}
      />
      <BottomCTA label="내 컬렉션에 추가하기" onClick={handleAddCollection} />
    </main>
  );
};

export default DetailPage;
