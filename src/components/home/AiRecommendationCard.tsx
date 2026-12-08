import { useState, type FormEvent } from "react";

import { AI_MESSAGE_MAX_LENGTH } from "../../apis/ai/chat";
import type { AiRecommendationCard as AiCard } from "../../apis/ai/recommendation";
import { useWeeklyRecommendations } from "../../hooks/useWeeklyRecommendations";
import { getHighQualityCoverUrl } from "../../util/imageUtil";
import { ArrowRightIcon, CloseIcon } from "../common/icons";
import { Skeleton, SkeletonGroup } from "../common/Skeleton";

type AiRecommendationCardProps = {
  onOpen: (initialMessage?: string) => void;
  onAlbumClick: (albumId: number) => void;
};

const HOME_LIMIT = 3;

const coverGradients = [
  "from-[#52d5c8] to-[#153b66]",
  "from-[#a38cff] to-[#351064]",
  "from-[#ffdd3f] to-[#8c7100]",
];

const AlbumTile = ({
  album,
  index,
  onClick,
  onDismiss,
}: {
  album: AiCard;
  index: number;
  onClick: () => void;
  onDismiss: () => void;
}) => (
  <article className="relative min-w-0">
    <button
      type="button"
      onClick={onClick}
      className="block w-full cursor-pointer text-left"
    >
      <div
        className={`aspect-square overflow-hidden rounded-xl bg-gradient-to-br ${coverGradients[index % coverGradients.length]}`}
      >
        {album.coverImageUrl && (
          <img
            src={getHighQualityCoverUrl(album.coverImageUrl)}
            alt=""
            className="h-full w-full object-cover"
            loading="lazy"
          />
        )}
      </div>
      <p className="mt-2 truncate text-xs font-bold text-[#151923]">
        {album.title}
      </p>
      <p className="mt-0.5 truncate text-[11px] text-[#737985]">
        {album.artistName}
      </p>
    </button>
    <button
      type="button"
      onClick={onDismiss}
      aria-label={`${album.title} 추천 숨기기`}
      className="absolute right-1 top-1 flex h-6 w-6 cursor-pointer items-center justify-center rounded-full bg-black/45 text-xs text-white"
    >
      <CloseIcon className="h-3 w-3" />
    </button>
  </article>
);

const PlaceholderTiles = () => (
  <div className="mt-5 grid grid-cols-3 gap-2.5" aria-hidden="true">
    {coverGradients.map((gradient) => (
      <div key={gradient} className="min-w-0">
        <div
          className={`aspect-square animate-pulse rounded-xl bg-gradient-to-br opacity-40 ${gradient}`}
        />
        <div className="mt-2 h-3 w-3/4 rounded bg-black/5" />
        <div className="mt-1 h-2.5 w-1/2 rounded bg-black/5" />
      </div>
    ))}
  </div>
);

const AiRecommendationCard = ({
  onOpen,
  onAlbumClick,
}: AiRecommendationCardProps) => {
  const [message, setMessage] = useState("");
  const weekly = useWeeklyRecommendations(HOME_LIMIT);
  const data = weekly.data;
  const items = data?.items ?? [];

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmedMessage = message.trim();
    onOpen(trimmedMessage || undefined);
  };

  const heading = (() => {
    if (data?.status === "READY" && data.tasteSummary) return data.tasteSummary;
    if (data?.status === "NO_MATCH")
      return "이번 주에는 추천할 음반을 찾지 못했어요";
    return "내 취향에 맞는 음반을 찾아드려요";
  })();

  // 분석을 시작하거나 다시 해야 하는 상태. 버튼을 눌렀을 때만 모델을 호출한다.
  const needsAnalysis =
    !weekly.loading &&
    (data?.status === "NOT_GENERATED" ||
      data?.status === "NO_MATCH" ||
      (data?.status === "READY" && items.length === 0));

  return (
    <section className="overflow-hidden rounded-[28px] bg-[linear-gradient(135deg,#fff9d9_0%,#fff0e4_100%)] p-5 shadow-sm ring-1 ring-black/[0.02]">
      <button
        type="button"
        onClick={() => onOpen()}
        className="block w-full cursor-pointer text-left"
        aria-label="AI 음반 추천 채팅 열기"
      >
        <div className="flex items-center gap-2 text-xs">
          <span className="rounded-lg bg-black px-2.5 py-1.5 font-bold text-[#ffdc39]">
            AI 추천
          </span>
          <span className="font-medium text-[#b45320]">
            {data?.stale ? "지난주 추천" : "매주 월요일 업데이트"}
          </span>
        </div>

        {weekly.loading ? (
          <SkeletonGroup className="mt-5 space-y-2">
            <Skeleton className="h-7 w-11/12 bg-black/10" />
            <Skeleton className="h-7 w-3/5 bg-black/10" />
          </SkeletonGroup>
        ) : (
          <h2 className="mt-5 text-[24px] font-extrabold leading-tight tracking-[-0.02em] text-[#111827]">
            {heading}
          </h2>
        )}
        <p className="mt-3 text-sm leading-6 text-[#625f5b]">
          내 컬렉션과 리뷰를 바탕으로 취향에 맞는 음반을 찾아드려요.
        </p>
      </button>

      {weekly.loading || weekly.refreshing ? (
        <PlaceholderTiles />
      ) : items.length > 0 ? (
        <div className="mt-5 grid grid-cols-3 gap-2.5">
          {items.map((album, index) => (
            <AlbumTile
              key={album.albumId}
              album={album}
              index={index}
              onClick={() => onAlbumClick(album.albumId)}
              onDismiss={() => void weekly.dismiss(album.albumId)}
            />
          ))}
        </div>
      ) : null}

      {weekly.refreshing && (
        <p className="mt-3 text-center text-xs text-[#9a6a4d]">
          취향을 분석하고 있어요. 몇 초 걸릴 수 있어요.
        </p>
      )}

      {weekly.error && !weekly.refreshing && (
        <p className="mt-3 text-xs text-brand-ink" role="alert">
          {weekly.error}
        </p>
      )}

      {needsAnalysis && !weekly.refreshing && (
        <button
          type="button"
          onClick={() => void weekly.refresh()}
          className="mt-4 h-11 w-full cursor-pointer rounded-full bg-black text-sm font-bold text-white"
        >
          {data?.status === "NOT_GENERATED"
            ? "내 취향 분석하기"
            : "다시 분석하기"}
        </button>
      )}

      <form
        onSubmit={handleSubmit}
        className="mt-5 flex h-13 items-center rounded-full bg-white p-1.5 pl-4 shadow-sm"
      >
        <label htmlFor="ai-recommendation-prompt" className="sr-only">
          AI에게 음반 추천 요청하기
        </label>
        <input
          id="ai-recommendation-prompt"
          value={message}
          onChange={(event) => setMessage(event.target.value)}
          maxLength={AI_MESSAGE_MAX_LENGTH}
          placeholder="어떤 음반 찾으세요? AI에게 물어보기"
          className="min-w-0 flex-1 bg-transparent text-sm text-[#171b24] placeholder:text-[#a8aeba]"
        />
        <button
          type="submit"
          aria-label="AI에게 질문 보내기"
          className="flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-full bg-black text-xl text-white"
        >
          <ArrowRightIcon className="h-5 w-5" />
        </button>
      </form>
    </section>
  );
};

export default AiRecommendationCard;
