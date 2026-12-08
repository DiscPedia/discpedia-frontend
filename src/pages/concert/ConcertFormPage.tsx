import { useEffect, useState, type FormEvent } from "react";
import { Link, useNavigate, useParams, useSearchParams } from "react-router-dom";
import { createConcertRecord, getConcertRecord, updateConcertRecord, type AttendanceStatus, type ConcertRecord } from "../../apis/concert/concert";
import { concertErrorMessage } from "../../apis/concert/errors";
import { getPerformance, type PerformanceDetail } from "../../apis/concert/performance";
import { searchArtists, type Artist } from "../../apis/recommand/artist";
import { ConcertScaffold } from "../../components/concert/ConcertScaffold";
import { useGoBack } from "../../hooks/useGoBack";
import { PerformanceInfo } from "../../components/concert/PerformanceInfo";
import "./form.css";
import ConcertLoading from "../../components/concert/ConcertLoading";
import Spinner from "../../components/common/Spinner";

export default function ConcertFormPage() {
  const { id } = useParams();
  const [searchParams] = useSearchParams();
  const recordId = id ? Number(id) : null;
  const kopisId = id ? null : searchParams.get("kopisId");

  if (id && (recordId === null || !Number.isSafeInteger(recordId) || recordId <= 0)) {
    return <ConcertScaffold title="관람 기록 수정"><p className="concert-error" role="alert">올바르지 않은 관람 기록 주소예요.</p></ConcertScaffold>;
  }

  return <ConcertForm key={id ? `record:${id}` : `performance:${kopisId ?? ""}`} recordId={recordId} kopisId={kopisId} />;
}

function ConcertForm({ recordId, kopisId }: { recordId: number | null; kopisId: string | null }) {
  const navigate = useNavigate();
  const goBack = useGoBack(recordId ? `/concert-records/${recordId}` : "/concert-records");
  const [status, setStatus] = useState<AttendanceStatus>("PLANNED");
  const [artistName, setArtistName] = useState("");
  const [artistOptions, setArtistOptions] = useState<Artist[]>([]);
  const [artistId, setArtistId] = useState<number | null>(null);
  const [concertName, setConcertName] = useState("");
  const [concertDate, setConcertDate] = useState("");
  const [venue, setVenue] = useState("");
  const [sessionLabel, setSessionLabel] = useState("");
  const [startTime, setStartTime] = useState("");
  const [seat, setSeat] = useState("");
  const [posterImageUrl, setPosterImageUrl] = useState<string | null>(null);
  const [loading, setLoading] = useState(Boolean(recordId || kopisId));
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [performance, setPerformance] = useState<PerformanceDetail | null>(null);
  const [loadError, setLoadError] = useState("");
  const [retry, setRetry] = useState(0);

  useEffect(() => {
    if (!recordId) return;
    let active = true;
    getConcertRecord(recordId).then((record: ConcertRecord) => {
      if (!active) return;
      setStatus(record.attendanceStatus);
      setArtistName(record.artist.name);
      setArtistId(record.artist.artistId);
      setConcertName(record.concertName);
      setConcertDate(record.concertDate);
      setVenue(record.venue);
      setSessionLabel(record.sessionLabel ?? "");
      setStartTime(record.startTime ?? "");
      setSeat(record.seat ?? "");
      setPosterImageUrl(record.posterImageUrl);
    }).catch((cause) => { if (active) setLoadError(concertErrorMessage(cause, "관람 기록을 불러오지 못했습니다.")); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [recordId, retry]);

  useEffect(() => {
    if (!kopisId) return;
    let active = true;
    getPerformance(kopisId).then((result) => {
      if (!active) return;
      setPerformance(result);
      setConcertName(result.concertName);
      setVenue(result.venue ?? "");
      setPosterImageUrl(result.posterImageUrl);
    }).catch((cause) => {
      if (active) setLoadError(concertErrorMessage(cause, "공연 정보를 불러오지 못했습니다."));
    }).finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [kopisId, retry]);

  useEffect(() => {
    if (!artistName.trim()) return;
    let active = true;
    const timer = window.setTimeout(() => {
      searchArtists({ q: artistName, size: 10 }).then((results) => {
        if (active) setArtistOptions(results);
      }).catch(() => { if (active) setArtistOptions([]); });
    }, 250);
    return () => { active = false; window.clearTimeout(timer); };
  }, [artistName]);

  function changeArtist(value: string) {
    setArtistName(value);
    if (!value.trim()) setArtistOptions([]);
    setArtistId(artistOptions.find((artist) => artist.name === value)?.id ?? null);
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (saving || loading || loadError) return;
    setError("");
    if (!artistName.trim() || !concertName.trim() || !concertDate || !venue.trim()) {
      setError("필수 항목을 모두 입력해 주세요.");
      return;
    }
    const data = {
      concertName: concertName.trim(), concertDate, venue: venue.trim(), attendanceStatus: status,
      sessionLabel: sessionLabel.trim() || null, startTime: startTime || null,
      seat: seat.trim() || null, posterImageUrl,
      ...(artistId ? { artistId } : { artistName: artistName.trim() }),
    };
    try {
      setSaving(true);
      const record = recordId
        ? await updateConcertRecord(recordId, data)
        : await createConcertRecord(data);
      // 수정은 들어온 상세로 돌아가고, 등록은 등록 화면을 새 상세로 바꿔 끼운다.
      // 그래야 뒤로 가기가 작성 화면이나 같은 상세로 다시 오지 않는다.
      if (recordId) goBack();
      else navigate(`/concert-records/${record.concertRecordId}`, { replace: true });
    } catch (cause) {
      setError(concertErrorMessage(cause, "관람 기록을 저장하지 못했습니다."));
    } finally {
      setSaving(false);
    }
  }

  return (
    <ConcertScaffold title={recordId ? "관람 기록 수정" : "관람 기록 등록"} backFallback={recordId ? `/concert-records/${recordId}` : "/concert-records"}
      bottomAction={<button className="concert-primary" type="submit" form="concert-record-form" disabled={saving || loading || Boolean(loadError)} aria-busy={saving}>{saving && <Spinner className="mr-2 inline-block h-4 w-4 align-[-3px]" />}관람 기록 저장</button>}>
      {loading ? <ConcertLoading rows={2} /> : loadError ? (
        <section className="concert-performance-error concert-card">
          <p className="concert-error" role="alert">{loadError}</p>
          <button type="button" onClick={() => { setLoadError(""); setLoading(true); setRetry((value) => value + 1); }}>다시 시도</button>
          <Link replace to={recordId ? "/concert-records" : "/concert-records/new"}>{recordId ? "목록으로" : "직접 등록"}</Link>
        </section>
      ) : (
        <form id="concert-record-form" className="concert-form" onSubmit={submit}>
          {performance && <PerformanceInfo performance={performance} />}
          <div className="concert-status-switch" role="group" aria-label="관람 상태">
            <button type="button" className={status === "PLANNED" ? "selected" : ""} onClick={() => setStatus("PLANNED")}>관람 예정</button>
            <button type="button" className={status === "ATTENDED" ? "selected" : ""} onClick={() => setStatus("ATTENDED")}>다녀옴</button>
          </div>
          <label>아티스트 *
            <input list="concert-artist-options" value={artistName} maxLength={100} onChange={(event) => changeArtist(event.target.value)} placeholder="아티스트 검색 또는 이름 직접 입력" required />
            <datalist id="concert-artist-options">{artistOptions.map((artist) => <option key={artist.id} value={artist.name} />)}</datalist>
          </label>
          <p className="concert-form-help">목록에 없다면 이름을 직접 입력하세요.</p>
          <label>공연명 *<input value={concertName} maxLength={200} onChange={(event) => setConcertName(event.target.value)} placeholder="공연명을 입력해 주세요" required /></label>
          <label>관람 날짜 *<input type="date" value={concertDate} onChange={(event) => setConcertDate(event.target.value)} required /></label>
          <label>공연장 *<input value={venue} maxLength={200} onChange={(event) => setVenue(event.target.value)} placeholder="공연장 이름 입력" required /></label>
          <div className="concert-form-row"><label>회차<input value={sessionLabel} maxLength={100} onChange={(event) => setSessionLabel(event.target.value)} placeholder="예: 2회차" /></label><label>시작 시간<input type="time" value={startTime} onChange={(event) => setStartTime(event.target.value)} /></label></div>
          <label>좌석<input value={seat} maxLength={200} onChange={(event) => setSeat(event.target.value)} placeholder="예: 2층 B구역 12열 8번" /></label>
          {posterImageUrl && <div className="concert-form-poster-field"><span>포스터</span><img className="concert-form-poster" src={posterImageUrl} alt="선택한 공연 포스터" /><button type="button" onClick={() => setPosterImageUrl(null)}>포스터 제외</button></div>}
          <p className="concert-hint">* 필수 항목 · 나머지는 선택 사항이에요.</p>
          {error && <p className="concert-error" role="alert">{error}</p>}
        </form>
      )}
    </ConcertScaffold>
  );
}
