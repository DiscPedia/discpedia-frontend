import backArrow from "../../assets/backArrow.svg";

type Props = {
  onClick: () => void;
  label?: string;
  /** 위치 지정용 (예: absolute left-4). 모양은 모든 화면에서 같게 둔다. */
  className?: string;
};

/** 모든 화면 공통 뒤로 가기 버튼. 흰 원 + 화살표라 흰 헤더와 이미지 위 모두에서 보인다. */
const BackButton = ({ onClick, label = "뒤로 가기", className = "" }: Props) => (
  <button
    type="button"
    onClick={onClick}
    aria-label={label}
    className={`flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-full bg-white shadow-sm ring-1 ring-black/5 transition-colors hover:bg-gray-50 ${className}`}
  >
    <img src={backArrow} alt="" className="h-5 w-5" />
  </button>
);

export default BackButton;
