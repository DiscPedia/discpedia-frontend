import type { PerformanceDetail } from "../../apis/concert/performance";

export function PerformanceInfo({
  performance,
}: {
  performance: PerformanceDetail;
}) {
  const period = [
    ...new Set([performance.startDate, performance.endDate].filter(Boolean)),
  ].join(" ~ ");

  return (
    <section
      className="concert-performance-info concert-card"
      aria-labelledby="concert-performance-title"
    >
      <h2 id="concert-performance-title">불러온 공연 정보</h2>
      <dl>
        <div>
          <dt>공연 기간</dt>
          <dd>{period || "공연 기간 미정"}</dd>
        </div>
        {performance.cast && (
          <div>
            <dt>출연진</dt>
            <dd>{performance.cast}</dd>
          </div>
        )}
        {performance.schedule && (
          <div>
            <dt>공연 일정</dt>
            <dd>{performance.schedule}</dd>
          </div>
        )}
      </dl>
      <p className="concert-hint">
        아티스트와 실제 관람 날짜·회차·시간을 확인해 입력해 주세요.
      </p>
    </section>
  );
}
