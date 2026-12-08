import { useEffect, useState, type FormEvent } from "react";
import { useParams } from "react-router-dom";
import { deleteConcertReview, getConcertRecord, putConcertReview, type ConcertRecord } from "../../apis/concert/concert";
import { concertErrorMessage } from "../../apis/concert/errors";
import { ConcertScaffold } from "../../components/concert/ConcertScaffold";
import { useGoBack } from "../../hooks/useGoBack";
import { concertDateLabel } from "../../components/concert/concertDate";
import "./review.css";
import ConcertLoading from "../../components/concert/ConcertLoading";
import Spinner from "../../components/common/Spinner";

export default function ConcertReviewPage() {
  const { id } = useParams();
  const recordId = Number(id);
  const validId = Number.isSafeInteger(recordId) && recordId > 0;
  const recordPath = validId ? `/concert-records/${recordId}` : "/concert-records";
  // 들어온 관람 기록 상세로 돌아간다. 상세를 다시 쌓으면 뒤로 가기에 두 번 남는다.
  const goBack = useGoBack(recordPath);
  const [record, setRecord] = useState<ConcertRecord | null>(null);
  const [rating, setRating] = useState(0);
  const [content, setContent] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(validId ? "" : "올바르지 않은 관람 기록 주소예요.");

  useEffect(() => {
    if (!validId) return;
    let active = true;
    getConcertRecord(recordId).then((result) => {
      if (!active) return;
      setRecord(result);
      setRating(result.review?.rating ?? 0);
      setContent(result.review?.content ?? "");
    }).catch((cause) => { if (active) setError(concertErrorMessage(cause, "공연 정보를 불러오지 못했습니다.")); });
    return () => { active = false; };
  }, [recordId, validId]);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!record || saving || record.attendanceStatus !== "ATTENDED") return;
    if (rating < 1 || !content.trim()) {
      setError("별점과 후기를 입력해 주세요.");
      return;
    }
    if (Array.from(content.trim()).length > 5000) {
      setError("후기는 5,000자 이내로 입력해 주세요.");
      return;
    }
    try {
      setSaving(true);
      setError("");
      await putConcertReview(recordId, { rating, content: content.trim() });
      goBack();
    } catch (cause) {
      setError(concertErrorMessage(cause, "후기를 저장하지 못했습니다."));
    } finally {
      setSaving(false);
    }
  }

  async function removeReview() {
    if (!record?.review || saving || !window.confirm("관람 후기를 삭제할까요?")) return;
    try {
      setSaving(true);
      setError("");
      await deleteConcertReview(recordId);
      goBack();
    } catch (cause) {
      setError(concertErrorMessage(cause, "후기를 삭제하지 못했습니다."));
    } finally {
      setSaving(false);
    }
  }

  return (
    <ConcertScaffold title={record?.review ? "관람 후기 수정" : "관람 후기 작성"} backFallback={recordPath}
      bottomAction={<button type="submit" form="concert-review-form" className="concert-primary" disabled={saving || !record || record.attendanceStatus !== "ATTENDED"} aria-busy={saving}>{saving && <Spinner className="mr-2 inline-block h-4 w-4 align-[-3px]" />}후기 저장</button>}>
      {record && <form id="concert-review-form" onSubmit={submit} className="concert-review-form">
        <div className="concert-review-summary concert-card"><strong>{record.concertName}</strong><span>{record.artist.name} · {concertDateLabel(record.concertDate)} · {record.venue}</span></div>
        {record.attendanceStatus === "ATTENDED" ? <>
          <h2>이 공연은 어땠나요?</h2>
          <div className="concert-review-stars" role="group" aria-label="별점 선택">{[1, 2, 3, 4, 5].map((value) => <button key={value} type="button" onClick={() => setRating(value)} className={value <= rating ? "selected" : ""} aria-label={`${value}점`} aria-pressed={value === rating}>★</button>)}</div>
          <p className="concert-review-score">{rating.toFixed(1)} / 5.0</p>
          <label htmlFor="concert-review-text">관람 후기</label>
          <textarea id="concert-review-text" value={content} onChange={(event) => setContent(event.target.value)} placeholder="공연에서 기억에 남은 순간을 적어 주세요." />
          <p className="concert-hint">{Array.from(content).length.toLocaleString()} / 5,000자 · 후기는 나만 볼 수 있어요.</p>
          {record.review && <button type="button" className="concert-delete-button" disabled={saving} onClick={removeReview}>후기 삭제</button>}
        </> : <p className="concert-error">관람 완료한 공연에 후기를 작성할 수 있어요.</p>}
        {error && <p className="concert-error" role="alert">{error}</p>}
      </form>}
      {!record && !error && <ConcertLoading rows={1} />}
      {!record && error && <p className="concert-error" role="alert">{error}</p>}
    </ConcertScaffold>
  );
}
