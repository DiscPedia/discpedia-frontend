import { type FormEvent, useState } from "react";
import { useNavigate } from "react-router-dom";

import {
  PieIcon,
  SearchIcon,
  StarIcon,
  TrendUpIcon,
} from "../components/common/icons";

const BENEFITS = [
  {
    Icon: TrendUpIcon,
    title: "컬렉션의 가치",
    body: "매일 갱신되는 시세로 총 가치와 변화를 보여 줘요.",
  },
  {
    Icon: PieIcon,
    title: "장르 분포",
    body: "어떤 음악을 많이 모았는지 한눈에 봐요.",
  },
  {
    Icon: StarIcon,
    title: "취향에 맞는 추천",
    body: "등록한 음반을 바탕으로 AI가 음반을 골라 줘요.",
  },
];

/**
 * 첫 가입 직후, 관심 아티스트를 고른 다음에 보여 주는 화면.
 * 음반을 하나라도 등록해야 포트폴리오와 추천이 채워지므로 첫 등록으로 이끈다. 건너뛸 수 있다.
 */
const FirstAlbumPage = () => {
  const navigate = useNavigate();
  const [keyword, setKeyword] = useState("");

  const handleSearch = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const query = keyword.trim();
    navigate(query ? `/search?q=${encodeURIComponent(query)}` : "/search", {
      replace: true,
    });
  };

  return (
    <main className="flex min-h-dvh w-full flex-col bg-page px-5 pb-6 pt-12">
      <h1 className="text-[24px] font-extrabold leading-tight text-gray-900">
        가지고 있는 음반을
        <br />
        하나 등록해 볼까요?
      </h1>
      <p className="mt-2 text-sm leading-6 text-gray-600">
        음반을 등록하면 이런 것들을 볼 수 있어요.
      </p>

      <ul className="mt-6 divide-y divide-gray-100 rounded-2xl bg-white">
        {BENEFITS.map(({ Icon, title, body }) => (
          <li key={title} className="flex items-center gap-3 px-4 py-4">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-brand-soft text-brand-ink">
              <Icon className="h-5 w-5" />
            </span>
            <div className="min-w-0">
              <p className="text-sm font-semibold text-gray-900">{title}</p>
              <p className="mt-0.5 text-[13px] leading-5 text-gray-600">
                {body}
              </p>
            </div>
          </li>
        ))}
      </ul>

      <form onSubmit={handleSearch} className="mt-6">
        <label
          htmlFor="first-album-search"
          className="text-sm font-semibold text-gray-900"
        >
          음반이나 아티스트 이름으로 찾기
        </label>
        <div className="mt-2 flex items-center gap-3 rounded-full border border-gray-200 bg-white px-4 py-3">
          <SearchIcon className="h-5 w-5 shrink-0 text-gray-400" />
          <input
            id="first-album-search"
            type="search"
            value={keyword}
            onChange={(event) => setKeyword(event.target.value)}
            placeholder="예) 아이유, Abbey Road"
            className="min-w-0 flex-1 bg-transparent text-sm text-gray-900 placeholder:text-gray-500"
          />
        </div>
        <button
          type="submit"
          className="mt-3 h-12 w-full rounded-[12px] bg-[#050505] text-[15px] font-semibold text-white"
        >
          음반 찾기
        </button>
      </form>

      <button
        type="button"
        onClick={() => navigate("/home", { replace: true })}
        className="mt-auto self-center px-4 py-3 text-sm font-semibold text-gray-600"
      >
        나중에 할게요
      </button>
    </main>
  );
};

export default FirstAlbumPage;
