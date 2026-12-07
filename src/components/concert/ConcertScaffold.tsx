import type { ReactNode } from "react";
import BackButton from "../common/BackButton";
import BottomNav from "../common/BottomNav";
import "./concert.css";
import { useGoBack } from "../../hooks/useGoBack";

type Props = {
  title: string;
  children: ReactNode;
  action?: { label: string; onClick: () => void };
  footer?: "navigation" | "private" | "none";
  bottomAction?: ReactNode;
  /** 기본은 이전 화면으로. 이전 기록이 없을 때(주소로 바로 진입) 갈 곳은 backFallback. */
  onBack?: () => void;
  backFallback?: string;
};

export function ConcertScaffold({
  title,
  children,
  action,
  footer = "none",
  bottomAction,
  onBack,
  backFallback = "/concert-records",
}: Props) {
  const goBack = useGoBack(backFallback);

  return (
    <div className="concert-page">
      <header className="concert-header">
        <BackButton
          className="concert-back"
          onClick={onBack ?? (() => goBack())}
        />
        <h1>{title}</h1>
        {action ? (
          <button type="button" onClick={action.onClick}>
            {action.label}
          </button>
        ) : (
          <span />
        )}
      </header>
      <main className="concert-main">{children}</main>
      {bottomAction && (
        <div className="concert-action-footer">{bottomAction}</div>
      )}
      {footer === "navigation" && <BottomNav />}
      {footer === "private" && (
        <footer className="concert-private-footer">
          내 기록만 볼 수 있어요
        </footer>
      )}
    </div>
  );
}
