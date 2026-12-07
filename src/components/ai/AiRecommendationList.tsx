import type { AiRecommendationCard } from "../../apis/ai/recommendation";
import { getHighQualityCoverUrl } from "../../util/imageUtil";
import { ChevronRightIcon } from "../common/icons";

type AiRecommendationListProps = {
  items: AiRecommendationCard[];
  onAlbumClick: (albumId: number) => void;
};

const formatPrice = (price: number | null) =>
  typeof price === "number" ? `${price.toLocaleString("ko-KR")}원` : null;

/** 2026-11-23 → 11.23 */
const formatObservedDate = (date: string) => date.slice(5).replace("-", ".");

const AiRecommendationList = ({
  items,
  onAlbumClick,
}: AiRecommendationListProps) => {
  return (
    <div className="mt-4 flex flex-col gap-2.5">
      {items.map((album, index) => {
        const salePrice = formatPrice(album.salePrice);
        const usedPrice = formatPrice(album.usedPrice);

        return (
          <button
            type="button"
            key={`${album.albumId}-${index}`}
            onClick={() => onAlbumClick(album.albumId)}
            className="flex w-full items-center gap-3 rounded-2xl bg-[#f6f7f9] p-3 text-left"
          >
            <div className="h-18 w-18 shrink-0 overflow-hidden rounded-xl bg-[linear-gradient(135deg,#83ded7,#1f3550)]">
              {album.coverImageUrl && (
                <img
                  src={getHighQualityCoverUrl(album.coverImageUrl)}
                  alt=""
                  className="h-full w-full object-cover"
                  loading="lazy"
                />
              )}
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-bold text-[#161b25]">
                {album.title}
              </p>
              <p className="mt-0.5 truncate text-xs text-[#707784]">
                {album.artistName}
              </p>
              {album.reason && (
                <p className="mt-1 line-clamp-2 text-xs leading-4 text-[#707784]">
                  {album.reason}
                </p>
              )}
              <div className="mt-1 flex flex-wrap items-center gap-1.5 text-xs font-semibold text-[#4667e8]">
                {album.mediaType && <span>{album.mediaType}</span>}
                {salePrice && <span>{salePrice}</span>}
                {usedPrice && (
                  <span className="text-[#2f8f5b]">
                    중고 {usedPrice}
                    {album.usedPriceObservedDate &&
                      ` (${formatObservedDate(album.usedPriceObservedDate)} 기준)`}
                  </span>
                )}
                {album.wishlisted && (
                  <span className="rounded-md bg-brand-soft px-1.5 py-0.5 text-[11px] text-[#e2622a]">
                    위시리스트에 담음
                  </span>
                )}
              </div>
            </div>
            <ChevronRightIcon className="h-4 w-4 shrink-0 text-brand" />
          </button>
        );
      })}
    </div>
  );
};

export default AiRecommendationList;
