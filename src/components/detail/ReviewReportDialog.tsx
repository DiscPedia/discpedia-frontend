import { useState } from "react";

import type { ReviewReportReason } from "../../apis/review";
import Spinner from "../common/Spinner";

const REASONS: { value: ReviewReportReason; label: string }[] = [
  { value: "SPAM", label: "스팸·광고" },
  { value: "ABUSE", label: "욕설·혐오·괴롭힘" },
  { value: "SEXUAL", label: "음란·선정적인 내용" },
  { value: "PERSONAL_INFO", label: "개인정보 노출" },
  { value: "OTHER", label: "기타" },
];

const DETAIL_MAX = 500;

interface Props {
  open: boolean;
  submitting?: boolean;
  onClose: () => void;
  onSubmit: (reason: ReviewReportReason, detail: string) => void;
}

/** 리뷰 신고 사유 선택 창. 열 때마다 새로 그려 이전 입력을 남기지 않는다. */
const ReviewReportDialog = ({
  open,
  submitting = false,
  onClose,
  onSubmit,
}: Props) => {
  if (!open) return null;
  return (
    <ReportForm submitting={submitting} onClose={onClose} onSubmit={onSubmit} />
  );
};

const ReportForm = ({ submitting, onClose, onSubmit }: Omit<Props, "open">) => {
  const [reason, setReason] = useState<ReviewReportReason | null>(null);
  const [detail, setDetail] = useState("");

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/40 sm:items-center"
      role="dialog"
      aria-modal="true"
      aria-labelledby="review-report-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md rounded-t-2xl bg-white p-5 pb-[calc(1.25rem+env(safe-area-inset-bottom))] sm:rounded-2xl"
        onClick={(event) => event.stopPropagation()}
      >
        <h2
          id="review-report-title"
          className="text-base font-bold text-gray-900"
        >
          리뷰 신고
        </h2>
        <p className="mt-1 text-xs text-gray-500">
          신고한 리뷰는 내 화면에서 바로 숨겨지고, 검토 후 조치합니다.
        </p>

        <fieldset className="mt-4 space-y-2">
          <legend className="sr-only">신고 사유</legend>
          {REASONS.map((item) => (
            <label
              key={item.value}
              className={`flex cursor-pointer items-center gap-3 rounded-xl border px-3 py-2.5 text-sm ${
                reason === item.value
                  ? "border-gray-900 bg-gray-50 font-semibold text-gray-900"
                  : "border-gray-200 text-gray-700"
              }`}
            >
              <input
                type="radio"
                name="review-report-reason"
                value={item.value}
                checked={reason === item.value}
                onChange={() => setReason(item.value)}
                className="accent-gray-900"
              />
              {item.label}
            </label>
          ))}
        </fieldset>

        <textarea
          value={detail}
          onChange={(event) =>
            setDetail(event.target.value.slice(0, DETAIL_MAX))
          }
          placeholder="자세한 내용을 적어 주세요 (선택)"
          rows={3}
          className="mt-3 w-full resize-none rounded-xl border border-gray-200 px-3 py-2 text-sm outline-none focus:border-gray-900"
        />
        <p className="text-right text-[11px] text-gray-400">
          {detail.length}/{DETAIL_MAX}
        </p>

        <div className="mt-3 flex gap-2">
          <button
            type="button"
            onClick={onClose}
            className="h-11 flex-1 rounded-xl bg-gray-100 text-sm font-semibold text-gray-700"
          >
            취소
          </button>
          <button
            type="button"
            disabled={!reason || submitting}
            onClick={() => reason && onSubmit(reason, detail)}
            aria-busy={submitting || undefined}
            className={`flex h-11 flex-1 items-center justify-center gap-2 rounded-xl bg-gray-900 text-sm font-semibold text-white ${
              submitting ? "cursor-progress" : "disabled:bg-gray-300"
            }`}
          >
            {submitting && <Spinner />}
            신고하기
          </button>
        </div>
      </div>
    </div>
  );
};

export default ReviewReportDialog;
