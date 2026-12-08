import type { ReactNode } from "react";

interface Props {
  /** 동그라미 안에 들어갈 아이콘 */
  icon: ReactNode;
  title: string;
  description?: string;
  /** 다음에 할 일 버튼 */
  actionLabel?: string;
  onAction?: () => void;
  className?: string;
}

/**
 * 보여 줄 내용이 없을 때의 안내. "없습니다"로 끝내지 않고 다음에 할 일을 버튼으로 알려 준다.
 */
const EmptyState = ({
  icon,
  title,
  description,
  actionLabel,
  onAction,
  className = "",
}: Props) => (
  <section
    className={`rounded-[22px] border border-[#e8e9ed] bg-white px-6 py-10 text-center ${className}`}
  >
    <div
      className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-brand-soft text-2xl text-brand-ink"
      aria-hidden="true"
    >
      {icon}
    </div>
    <h2 className="mt-4 break-keep text-base font-bold text-gray-900">
      {title}
    </h2>
    {description && (
      <p className="mx-auto mt-2 max-w-[30ch] break-keep text-sm leading-6 text-gray-600">
        {description}
      </p>
    )}
    {actionLabel && onAction && (
      <button
        type="button"
        onClick={onAction}
        className="mt-5 rounded-full bg-brand px-5 py-2.5 text-sm font-bold text-white"
      >
        {actionLabel}
      </button>
    )}
  </section>
);

export default EmptyState;
