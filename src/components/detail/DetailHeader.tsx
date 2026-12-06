import backArrow from "../../assets/backArrow.svg";

interface Props {
  onBack?: () => void;
  onLike?: () => void;
  onShare?: () => void;
  liked?: boolean;
}

const DetailHeader = ({ onBack, onLike, onShare, liked = false }: Props) => {
  return (
    <div className="absolute left-0 right-0 top-4 flex items-center justify-between px-4">
      <button
        type="button"
        onClick={onBack}
        className="flex h-9 w-9 items-center justify-center rounded-full bg-white/70 backdrop-blur"
        aria-label="뒤로 가기"
      >
        <img src={backArrow} alt="" className="h-5 w-5" />
      </button>
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={onLike}
          className="flex h-9 w-9 items-center justify-center rounded-full bg-white/70 backdrop-blur"
          aria-label={liked ? "위시리스트에서 삭제" : "위시리스트에 추가"}
          aria-pressed={liked}
        >
          <span
            className={`text-xl leading-none ${liked ? "text-red-500" : "text-gray-900"}`}
          >
            {liked ? "♥" : "♡"}
          </span>
        </button>
        <button
          type="button"
          onClick={onShare}
          className="flex h-9 w-9 items-center justify-center rounded-full bg-white/70 backdrop-blur"
          aria-label="open product page"
        >
          <span className="text-lg">↗</span>
        </button>
      </div>
    </div>
  );
};

export default DetailHeader;
