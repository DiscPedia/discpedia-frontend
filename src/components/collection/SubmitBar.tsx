import Spinner from "../common/Spinner";
interface Props {
  label: string;
  onSubmit: () => void;
  disabled?: boolean;
  /** 처리 중. 글자는 그대로 두고 앞에 스피너를 붙인다. */
  loading?: boolean;
}

const SubmitBar = ({
  label,
  onSubmit,
  disabled = false,
  loading = false,
}: Props) => {
  return (
    <div className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-160 px-4 pb-4 bg-transparent">
      <button
        type="button"
        onClick={onSubmit}
        disabled={disabled}
        aria-busy={loading || undefined}
        className={`flex h-12 w-full items-center justify-center gap-2 rounded-2xl bg-black text-sm font-semibold text-white shadow-lg ${
          // 처리 중에는 원래 색을 유지한다. 회색 위에서는 흰 스피너가 잘 안 보인다.
          loading
            ? "cursor-progress"
            : "disabled:bg-gray-300 disabled:shadow-none"
        }`}
      >
        {loading && <Spinner />}
        {label}
      </button>
    </div>
  );
};

export default SubmitBar;
