/**
 * 사용자가 누른 동작을 기다리는 동안 보여 주는 표시. 색은 글자색을 따른다.
 * 버튼 안에서는 글자를 그대로 두고 옆에 붙여, 버튼 크기가 변하지 않게 쓴다.
 */
const Spinner = ({
  className = "h-4 w-4",
  label,
}: {
  className?: string;
  /** 혼자 쓰일 때 화면 낭독기에 읽힐 말. 버튼 안에서는 생략한다. */
  label?: string;
}) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    role={label ? "status" : undefined}
    aria-label={label}
    aria-hidden={label ? undefined : true}
    className={`shrink-0 animate-spin motion-reduce:[animation-duration:2.4s] ${className}`}
  >
    <circle
      cx="12"
      cy="12"
      r="9"
      stroke="currentColor"
      strokeOpacity="0.25"
      strokeWidth="3"
    />
    <path
      d="M21 12a9 9 0 0 0-9-9"
      stroke="currentColor"
      strokeWidth="3"
      strokeLinecap="round"
    />
  </svg>
);

export default Spinner;
