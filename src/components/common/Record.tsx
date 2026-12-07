import { useNavigate } from "react-router-dom";
import { getHighQualityCoverUrl } from "../../util/imageUtil";
type RecordItem = {
  id: number;
  label: string;
  format: string;
  title: string;
  subtitle: string;
  date: string;
  coverImageUrl?: string;
};

const Record = ({ item }: { item: RecordItem }) => {
  const navigate = useNavigate();

  return (
    <div className="grid grid-cols-1 gap-4">
      <button
        type="button"
        onClick={() =>
          navigate(`/detail/${item.id}`, { state: { record: item } })
        }
        className="cursor-pointer text-left"
      >
        <article className="bg-white rounded-3xl border border-gray-100 shadow-md overflow-hidden">
          <div className="relative aspect-square bg-gray-100">
            {item.coverImageUrl ? (
              <img
                src={getHighQualityCoverUrl(item.coverImageUrl)}
                alt=""
                className="h-full w-full object-cover"
                loading="lazy"
              />
            ) : (
              <div className="h-full w-full bg-gray-100" />
            )}
            <div className="absolute left-3 right-3 top-3 flex items-center justify-between text-[10px] font-semibold">
              <span className="bg-info text-white px-2 py-0.5 rounded-full">
                {item.label}
              </span>
              <span className="bg-black text-white px-2 py-0.5 rounded-full">
                {item.format}
              </span>
            </div>
          </div>
          {/* 제목이 날짜·가격에 밀려 잘리지 않게 한 줄을 통째로 준다 */}
          <div className="px-4 pb-4 pt-3">
            <p className="truncate text-base font-semibold text-gray-900">
              {item.title}
            </p>
            <div className="mt-1 flex items-baseline justify-between gap-2">
              <p className="min-w-0 truncate text-sm text-gray-500">
                {item.subtitle}
              </p>
              <span className="shrink-0 text-xs text-gray-400 tabular-nums">
                {item.date}
              </span>
            </div>
          </div>
        </article>
      </button>
    </div>
  );
};

export default Record;
