import BackButton from "../common/BackButton";
import { ExternalLinkIcon, HeartIcon } from "../common/icons";

interface Props {
  onBack: () => void;
  onLike?: () => void;
  onShare?: () => void;
  liked?: boolean;
}

const DetailHeader = ({ onBack, onLike, onShare, liked = false }: Props) => {
  return (
    <div className="absolute left-0 right-0 top-4 flex items-center justify-between px-4">
      <BackButton onClick={onBack} />
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={onLike}
          className="flex h-9 w-9 items-center justify-center rounded-full bg-white shadow-sm ring-1 ring-black/5"
          aria-label={liked ? "위시리스트에서 삭제" : "위시리스트에 추가"}
          aria-pressed={liked}
        >
          <HeartIcon
            filled={liked}
            className={`h-5 w-5 ${liked ? "text-red-500" : "text-gray-900"}`}
          />
        </button>
        <button
          type="button"
          onClick={onShare}
          className="flex h-9 w-9 items-center justify-center rounded-full bg-white shadow-sm ring-1 ring-black/5"
          aria-label="판매 페이지 열기"
        >
          <ExternalLinkIcon className="h-5 w-5 text-gray-900" />
        </button>
      </div>
    </div>
  );
};

export default DetailHeader;
