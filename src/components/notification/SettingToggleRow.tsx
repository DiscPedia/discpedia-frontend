type Props = {
  title: string;
  description?: string;
  checked: boolean;
  disabled?: boolean;
  onChange: (checked: boolean) => void;
};

/** 알림 설정 한 줄: 제목 · 설명 · 토글 */
const SettingToggleRow = ({
  title,
  description,
  checked,
  disabled,
  onChange,
}: Props) => (
  <div
    className={`flex items-center gap-3 px-4 py-3.5 ${disabled ? "opacity-40" : ""}`}
  >
    <div className="min-w-0 flex-1">
      <p className="text-[15px] font-semibold text-gray-900">{title}</p>
      {description && (
        <p className="mt-0.5 text-xs text-gray-400">{description}</p>
      )}
    </div>
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={title}
      disabled={disabled}
      onClick={() => onChange(!checked)}
      className={`relative h-7 w-12 shrink-0 rounded-full transition-colors ${
        checked ? "bg-[#ED732E]" : "bg-gray-300"
      }`}
    >
      <span
        className={`absolute top-0.5 left-0.5 h-6 w-6 rounded-full bg-white shadow transition-transform ${
          checked ? "translate-x-5" : ""
        }`}
      />
    </button>
  </div>
);

export default SettingToggleRow;
