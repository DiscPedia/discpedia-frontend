import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";

import { searchAlbums, type AlbumSearchItem } from "../apis/aladin";
import Record from "../components/common/Record";
import searchIcon from "../assets/search.svg";
import { useNewReleases } from "../hooks/useNewReleases";

const toRecordItem = (item: AlbumSearchItem) => ({
  id: item.aladinItemId,
  label: "NEW",
  format: item.mediaType,
  title: item.title,
  subtitle: item.artistName,
  date: item.releaseDate.replaceAll("-", "."),
  coverImageUrl: item.coverImageUrl,
});

const SearchPage = () => {
  // 검색어를 주소(?q=)에도 둬서, 결과에서 상세로 갔다가 뒤로 와도 검색어와 결과가 남는다.
  // 입력창은 로컬 상태로 두고 주소는 뒤따라 맞춘다 (주소를 바로 입력값으로 쓰면 빠르게 칠 때 글자가 빠진다).
  const [searchParams, setSearchParams] = useSearchParams();
  const [keyword, setKeyword] = useState(() => searchParams.get("q") ?? "");

  useEffect(() => {
    if ((searchParams.get("q") ?? "") === keyword) return;
    setSearchParams(keyword ? { q: keyword } : {}, { replace: true });
  }, [keyword, searchParams, setSearchParams]);

  const [searchState, setSearchState] = useState<{
    items: AlbumSearchItem[];
    loading: boolean;
    error: string | null;
  }>({
    items: [],
    loading: false,
    error: null,
  });
  const trimmedKeyword = keyword.trim();
  const isSearching = trimmedKeyword.length > 0;
  const {
    items: newReleaseItems,
    loading: newReleaseLoading,
    error: newReleaseError,
  } = useNewReleases(20);

  useEffect(() => {
    if (!trimmedKeyword) {
      return;
    }

    let ignore = false;
    const timer = window.setTimeout(async () => {
      try {
        setSearchState((prev) => ({
          ...prev,
          loading: true,
          error: null,
        }));

        const data = await searchAlbums({
          q: trimmedKeyword,
          limit: 10,
          offset: 0,
        });

        if (!ignore) {
          setSearchState({
            items: data.items,
            loading: false,
            error: null,
          });
        }
      } catch {
        if (!ignore) {
          setSearchState({
            items: [],
            loading: false,
            error: "Failed to search albums",
          });
        }
      }
    }, 300);

    return () => {
      ignore = true;
      window.clearTimeout(timer);
    };
  }, [trimmedKeyword]);

  const records = useMemo(
    () =>
      (isSearching ? searchState.items : newReleaseItems).map((item) =>
        toRecordItem(item),
      ),
    [isSearching, newReleaseItems, searchState.items],
  );
  const loading = isSearching ? searchState.loading : newReleaseLoading;
  const error = isSearching ? searchState.error : newReleaseError;
  const title = isSearching ? "검색 결과" : "새로 나온 음반";

  return (
    <main className="flex-1 w-full overflow-y-auto scrollbar-hide bg-page">
      <div className="px-4 pb-10 pt-4 flex flex-col gap-6">
        <section className="w-full">
          <div className="bg-white rounded-full px-4 py-3 flex items-center gap-3 shadow-sm border border-gray-100">
            <img src={searchIcon} alt="" className="h-5 w-5" />
            <input
              type="text"
              value={keyword}
              onChange={(event) => setKeyword(event.target.value)}
              placeholder="아티스트, 앨범명, 장르 검색"
              aria-label="음반 검색"
              className="min-w-0 flex-1 bg-transparent text-sm text-gray-900 placeholder:text-gray-500"
            />
          </div>
        </section>
        <h1 className="text-xl font-bold text-gray-900">{title}</h1>
        {loading && (
          <section className="grid grid-cols-2 gap-4">
            {Array.from({ length: 4 }).map((_, index) => (
              <div
                key={index}
                className="h-[250px] rounded-3xl bg-white border border-gray-100 shadow-md animate-pulse"
              />
            ))}
          </section>
        )}
        {!loading && error && (
          <div className="bg-white rounded-2xl p-4 text-sm text-gray-500 border border-gray-100">
            {isSearching
              ? "검색 결과를 불러오지 못했습니다."
              : "새 음반 목록을 불러오지 못했습니다."}
          </div>
        )}
        {!loading && !error && records.length === 0 && (
          <div className="bg-white rounded-2xl p-4 text-sm text-gray-500 border border-gray-100">
            {isSearching
              ? "검색 결과가 없습니다."
              : "새로 나온 음반이 없습니다."}
          </div>
        )}
        <section className="grid grid-cols-2 gap-4">
          {!loading &&
            !error &&
            records.map((item) => <Record key={item.id} item={item} />)}
        </section>
      </div>
    </main>
  );
};

export default SearchPage;
