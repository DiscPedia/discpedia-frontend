import { useEffect, useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import { concertErrorMessage } from "../../apis/concert/errors";
import {
  getPerformances,
  type Performance,
  type PerformanceSearchParams,
} from "../../apis/concert/performance";
import "./performance-search.css";
import ConcertLoading from "./ConcertLoading";
import Spinner from "../common/Spinner";

function periodLabel({ startDate, endDate }: Performance) {
  const dates = [startDate, endDate].filter(Boolean);
  return [...new Set(dates)].join(" ~ ") || "공연 기간 미정";
}

export function PerformanceSearchSection() {
  const [query, setQuery] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [validationError, setValidationError] = useState("");
  const [request, setRequest] = useState<PerformanceSearchParams>({ page: 0 });
  const [items, setItems] = useState<Performance[]>([]);
  const [hasNext, setHasNext] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    getPerformances(request)
      .then((result) => {
        if (!active) return;
        setItems((previous) =>
          request.page === 0 ? result.items : [...previous, ...result.items],
        );
        setHasNext(result.hasNext);
      })
      .catch((cause) => {
        if (active)
          setError(
            concertErrorMessage(cause, "공연 정보를 불러오지 못했습니다."),
          );
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [request]);

  function search(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const days = (Date.parse(endDate) - Date.parse(startDate)) / 86_400_000;
    if (
      (startDate || endDate) &&
      (!startDate ||
        !endDate ||
        !Number.isFinite(days) ||
        days < 0 ||
        days > 30)
    ) {
      setValidationError(
        "시작일과 종료일을 포함해 31일 이내의 기간을 선택해 주세요.",
      );
      return;
    }
    setValidationError("");
    setError("");
    setItems([]);
    setHasNext(false);
    setLoading(true);
    setRequest({ q: query.trim(), startDate, endDate, page: 0 });
  }

  function loadPage(page: number) {
    if (loading) return;
    setError("");
    setLoading(true);
    setRequest({ ...request, page });
  }

  return (
    <section
      className="performance-search"
      aria-labelledby="performance-search-title"
    >
      <div className="performance-search-heading">
        <h2 id="performance-search-title">공연 찾아보기</h2>
        <Link to="/concert-records/new">직접 등록</Link>
      </div>
      <form className="performance-search-form" onSubmit={search}>
        <label htmlFor="performance-query">공연명</label>
        <div className="performance-search-query">
          <input
            id="performance-query"
            type="search"
            maxLength={100}
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="공연명으로 검색해 보세요"
          />
          <button type="submit" className="performance-search-button">
            검색
          </button>
        </div>
        <div className="performance-search-dates">
          <label>
            시작일
            <input
              type="date"
              value={startDate}
              max="9999-12-31"
              required={Boolean(endDate)}
              onChange={(event) => setStartDate(event.target.value)}
            />
          </label>
          <label>
            종료일
            <input
              type="date"
              value={endDate}
              min={startDate || undefined}
              max="9999-12-31"
              required={Boolean(startDate)}
              onChange={(event) => setEndDate(event.target.value)}
            />
          </label>
        </div>
        <p className="concert-hint">
          기간을 지정하지 않으면 오늘부터 31일간의 공연을 조회해요.
        </p>
        {validationError && (
          <p className="concert-error" role="alert">
            {validationError}
          </p>
        )}
      </form>
      <div aria-busy={loading}>
        {items.length > 0 && (
          <ul
            className="performance-search-results"
            aria-label="공연 검색 결과"
            tabIndex={0}
          >
            {items.map((item) => (
              <li
                key={item.kopisId}
                className="performance-search-card concert-card"
              >
                <Link
                  className="performance-search-select"
                  to={`/concert-records/new?${new URLSearchParams({ kopisId: item.kopisId })}`}
                  aria-label={`${item.concertName} 선택해서 등록`}
                >
                  <div className="performance-search-poster concert-poster">
                    <span>포스터 준비 중</span>
                    {item.posterImageUrl && (
                      <img
                        src={item.posterImageUrl}
                        alt={`${item.concertName} 포스터`}
                        loading="lazy"
                        onError={(event) => {
                          event.currentTarget.hidden = true;
                        }}
                      />
                    )}
                  </div>
                  <h3>{item.concertName}</h3>
                  <p>{periodLabel(item)}</p>
                  <p>{item.venue || "공연장 미정"}</p>
                  <span className="performance-search-select-label">
                    선택해서 등록
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        )}
        <div className="performance-search-status" role="status">
          {loading && items.length === 0 && <ConcertLoading rows={2} />}
          {!loading && !error && items.length === 0 && (
            <p className="concert-hint">
              조회된 공연이 없어요. 공연명이나 기간을 바꿔 검색해 보세요.
            </p>
          )}
        </div>
        {error && (
          <p className="concert-error" role="alert">
            {error}
          </p>
        )}
        {error ? (
          <button
            type="button"
            className="performance-search-more"
            disabled={loading}
            onClick={() => loadPage(request.page ?? 0)}
          >
            다시 시도
          </button>
        ) : (
          hasNext && (
            <button
              type="button"
              className="performance-search-more"
              disabled={loading}
              aria-busy={loading}
              onClick={() => loadPage((request.page ?? 0) + 1)}
            >
              {loading && (
                <Spinner className="mr-2 inline-block h-4 w-4 align-[-3px]" />
              )}
              공연 더 보기
            </button>
          )
        )}
      </div>
      <p className="performance-search-source">
        공연 정보 제공: KOPIS 공연예술통합전산망
      </p>
    </section>
  );
}
