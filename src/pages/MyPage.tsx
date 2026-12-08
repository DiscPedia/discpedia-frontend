import { useState, useEffect, useMemo } from "react";
import defaultProfile from "../assets/defaultProfile.svg";
import collectionIcon from "../assets/collection.svg";
import likeIcon from "../assets/like.svg";
import reviewIcon from "../assets/review.svg";
import rightChevronIcon from "../assets/rightChev.svg";
import { useNavigate } from "react-router-dom";
import { deleteAccount, logout } from "../apis/auth/auth";

import {
  getMe,
  getMyPageStats,
  type Me,
  type MyPageStats,
} from "../apis/mypage/mypage";
import { Skeleton, SkeletonGroup } from "../components/common/Skeleton";
import Spinner from "../components/common/Spinner";

const MyPage = () => {
  const [me, setMe] = useState<Me | null>(null);
  const [stats, setStats] = useState<MyPageStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");

  const navigate = useNavigate();
  const displayName =
    me?.nickname?.trim() ||
    me?.userName?.trim() ||
    me?.username?.trim() ||
    me?.name?.trim() ||
    "사용자";

  const handleLogout = async () => {
    const ok = window.confirm("로그아웃 하시겠습니까?");
    if (!ok) return;
    await logout();
    navigate("/login", { replace: true });
  };

  const [deleting, setDeleting] = useState(false);
  const handleDeleteAccount = async () => {
    const ok = window.confirm(
      "회원 탈퇴하시겠습니까?\n리뷰, 컬렉션, 관심 아티스트, 공연 기록, AI 대화 등 모든 데이터가 즉시 삭제되며 되돌릴 수 없습니다.",
    );
    if (!ok || deleting) return;
    try {
      setDeleting(true);
      await deleteAccount();
      navigate("/login", { replace: true });
    } catch (error) {
      console.error("회원 탈퇴 실패", error);
      window.alert("회원 탈퇴에 실패했습니다. 잠시 후 다시 시도해 주세요.");
      setDeleting(false);
    }
  };

  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      try {
        setLoading(true);
        setErrorMessage("");
        const [meData, statsData] = await Promise.all([
          getMe(),
          getMyPageStats(),
        ]);
        if (!cancelled) {
          setMe(meData);
          setStats(statsData);
        }
      } catch {
        if (!cancelled) {
          setErrorMessage("마이페이지 정보를 불러오지 못했습니다.");
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };
    void load();
    return () => {
      cancelled = true;
    };
  }, []);

  const statItems = useMemo(
    () => [
      {
        icon: collectionIcon,
        n: stats?.collectionCount ?? 0,
        label: "컬렉션",
        path: "/collection",
      },
      {
        icon: likeIcon,
        n: stats?.wishlistCount ?? 0,
        label: "위시리스트",
        path: "/collection?tab=WISHLIST",
      },
      {
        icon: reviewIcon,
        n: stats?.reviewCount ?? 0,
        label: "작성 리뷰",
        path: "/myReview",
      },
    ],
    [stats],
  );

  if (loading) {
    return (
      <div className="w-full flex-1 overflow-y-auto scrollbar-hide bg-page px-4 pb-6 pt-2">
        <SkeletonGroup>
          <div className="mb-3 flex items-center gap-3 rounded-2xl border border-gray-200 bg-white p-4">
            <Skeleton className="h-14 w-14 shrink-0 rounded-full" />
            <div className="flex-1 space-y-2">
              <Skeleton className="h-4 w-24" />
              <Skeleton className="h-3.5 w-40" />
            </div>
            <Skeleton className="h-8 w-16 rounded-full" />
          </div>
          <div className="mb-3 grid grid-cols-3 gap-2">
            {[0, 1, 2].map((key) => (
              <div
                key={key}
                className="flex flex-col items-center gap-2 rounded-2xl border border-gray-200 bg-white py-4"
              >
                <Skeleton className="h-8 w-8 rounded-full" />
                <Skeleton className="h-5 w-8" />
                <Skeleton className="h-3 w-12" />
              </div>
            ))}
          </div>
          <div className="divide-y divide-gray-100 overflow-hidden rounded-2xl border border-gray-200 bg-white">
            {[0, 1, 2, 3, 4].map((key) => (
              <div key={key} className="px-4 py-[18px]">
                <Skeleton className="h-4 w-36" />
              </div>
            ))}
          </div>
        </SkeletonGroup>
      </div>
    );
  }

  if (errorMessage) {
    return (
      <div className="w-full flex-1 overflow-y-auto scrollbar-hide bg-page px-4 pb-6 pt-2">
        <div className="rounded-2xl border border-red-200 bg-white p-4 text-sm text-red-600 shadow-sm shadow-gray-200/50">
          {errorMessage}
        </div>
      </div>
    );
  }

  return (
    <div className="w-full flex-1 overflow-y-auto scrollbar-hide bg-page px-4 pb-6 pt-2">
      {/* 프로필 카드 */}
      <section className="mb-3 flex items-center gap-3 rounded-2xl border border-gray-200 bg-white p-4 shadow-sm shadow-gray-200/50">
        <img
          src={defaultProfile}
          alt="프로필"
          className="h-14 w-14 shrink-0 rounded-full object-cover"
        />
        <div className="min-w-0 flex-1">
          <p className="font-semibold text-gray-900">{displayName}</p>
          <p className="text-sm text-gray-500">{me?.email ?? ""}</p>
          {me?.provider ? (
            <p className="text-xs text-gray-400">로그인: {me.provider}</p>
          ) : null}
        </div>
        <button
          type="button"
          className="shrink-0 rounded-full bg-gray-100 px-3 py-1.5 text-sm text-gray-800 shadow-sm shadow-gray-200/50"
          onClick={handleLogout}
        >
          로그아웃
        </button>
      </section>
      {/* 통계 */}
      <div className="mb-3 grid grid-cols-3 gap-2">
        {statItems.map((item) => (
          <button
            type="button"
            key={item.label}
            onClick={() => navigate(item.path)}
            className="flex flex-col items-center rounded-2xl border border-gray-200 bg-white py-4 shadow-sm shadow-gray-200/50"
          >
            <img src={item.icon} alt="" className="mb-2 h-8 w-8" />
            <p className="text-lg font-bold text-gray-900">{item.n}</p>
            <p className="text-xs text-gray-500">{item.label}</p>
          </button>
        ))}
      </div>
      {/* 메뉴 */}
      <nav className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm shadow-gray-200/50">
        {[
          { title: "콘서트 관람 기록", path: "/concert-records" },
          { title: "내 리뷰 모아보기", path: "/myReview" },
          { title: "관심 아티스트 관리", path: "/recommand" },
          { title: "포트폴리오 변동 내역", path: "/portfolio" },
          { title: "알림 설정", path: "/notification-settings" },
        ].map((item) => (
          <button
            key={item.title}
            onClick={() => navigate(item.path)}
            type="button"
            className="flex w-full items-center justify-between px-4 py-4 text-left text-gray-900 border-b border-gray-100"
          >
            <span>{item.title}</span>
            <img src={rightChevronIcon} alt="" className="h-4 w-4 opacity-40" />
          </button>
        ))}
      </nav>
      <div className="mt-6 flex justify-center">
        <button
          type="button"
          onClick={handleDeleteAccount}
          disabled={deleting}
          className="px-3 py-2 text-xs text-gray-400 underline underline-offset-2 disabled:cursor-progress"
        >
          {deleting && <Spinner className="h-3 w-3" />}
          회원 탈퇴
        </button>
      </div>
    </div>
  );
};

export default MyPage;
