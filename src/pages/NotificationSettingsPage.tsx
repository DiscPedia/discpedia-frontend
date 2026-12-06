import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import backArrow from "../assets/backArrow.svg";
import {
  getNotificationSettings,
  updateNotificationSettings,
  type NotificationSettings,
  type NotificationToggleKey,
} from "../apis/notification/notification";
import SettingToggleRow from "../components/notification/SettingToggleRow";

/** key가 null이면 백엔드에 아직 없는 설정이다. 화면 구성은 지키되 '준비 중'으로 꺼 둔다. */
type Row = {
  key: NotificationToggleKey | null;
  title: string;
  description?: string;
};

/** 모바일 알림 설정과 같은 섹션 구성 */
const SECTIONS: { title: string; rows: Row[] }[] = [
  {
    title: "발매",
    rows: [
      {
        key: "artistNewReleaseEnabled",
        title: "관심 아티스트 신보",
        description: "관심 아티스트의 음반이 알라딘에 등록되면",
      },
      {
        key: "preorderReminderEnabled",
        title: "예약판매 시작 알림",
        description: "시작 하루 전 · 당일 오전에 알려드려요",
      },
    ],
  },
  {
    title: "시세 · 위시리스트",
    rows: [
      {
        key: "priceAlertEnabled",
        title: "목표가 도달",
        description: "음반별로 설정한 가격 이하로 떨어지면",
      },
      {
        key: null,
        title: "위시리스트 새 매물",
        description: "위시리스트 음반의 중고 매물이 올라오면",
      },
    ],
  },
  {
    title: "활동 · 추천",
    rows: [
      { key: null, title: "리뷰 좋아요" },
      {
        key: null,
        title: "주간 AI 추천",
        description: "매주 월요일 오전 10시",
      },
    ],
  },
  {
    title: "방해 금지",
    rows: [
      {
        key: null,
        title: "야간 방해 금지",
        description: "22:00 ~ 08:00 알림을 모아서 아침에 보내요",
      },
    ],
  },
];

/** 알림 설정. 토글은 바로 저장된다. */
const NotificationSettingsPage = () => {
  const navigate = useNavigate();
  const [settings, setSettings] = useState<NotificationSettings | null>(null);
  const [loadFailed, setLoadFailed] = useState(false);

  useEffect(() => {
    let cancelled = false;
    getNotificationSettings()
      .then((data) => {
        if (!cancelled) setSettings(data);
      })
      .catch(() => {
        if (!cancelled) setLoadFailed(true);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  /** 바로 반영하고(낙관적 업데이트), 실패하면 이전 값으로 되돌린다. */
  const change = async (key: NotificationToggleKey, value: boolean) => {
    if (!settings) return;
    const previous = settings;
    setSettings({ ...settings, [key]: value });
    try {
      setSettings(await updateNotificationSettings({ [key]: value }));
    } catch {
      setSettings(previous);
      window.alert("알림 설정을 저장하지 못했습니다.");
    }
  };

  return (
    <div className="flex min-h-dvh w-full flex-col bg-[#F5F5F5]">
      <header className="relative flex h-14 shrink-0 items-center bg-white px-4">
        <button
          type="button"
          className="absolute left-4 top-1/2 z-10 -translate-y-1/2 p-1"
          onClick={() => navigate(-1)}
          aria-label="뒤로 가기"
        >
          <img src={backArrow} alt="" className="h-6 w-6" />
        </button>
        <h1 className="w-full text-center text-base font-semibold text-gray-900">
          알림 설정
        </h1>
      </header>

      {!settings ? (
        <p className="px-4 pt-3 text-sm text-gray-500">
          {loadFailed ? "알림 설정을 불러오지 못했습니다." : "불러오는 중..."}
        </p>
      ) : (
        <div className="flex flex-col gap-2 px-4 pb-10 pt-2">
          <div className="overflow-hidden rounded-2xl bg-white">
            <SettingToggleRow
              title="앱 푸시 알림 받기"
              description="DiscPedia 앱에서 푸시로 받아요. 꺼두면 알림 목록에만 쌓여요"
              checked={settings.pushEnabled}
              onChange={(value) => void change("pushEnabled", value)}
            />
          </div>

          {SECTIONS.map((section) => (
            <section key={section.title} className="flex flex-col gap-2">
              <h2 className="mt-3 text-sm font-semibold text-gray-500">
                {section.title}
              </h2>
              <div className="overflow-hidden rounded-2xl bg-white">
                {section.rows.map((row, index) => {
                  const key = row.key;
                  return (
                    <div
                      key={row.title}
                      className={index > 0 ? "border-t border-gray-100" : ""}
                    >
                      {key === null ? (
                        <SettingToggleRow
                          title={row.title}
                          description={
                            row.description
                              ? `${row.description} · 준비 중`
                              : "준비 중"
                          }
                          checked={false}
                          disabled
                          onChange={() => {}}
                        />
                      ) : (
                        <SettingToggleRow
                          title={row.title}
                          description={row.description}
                          checked={settings[key]}
                          disabled={!settings.pushEnabled}
                          onChange={(value) => void change(key, value)}
                        />
                      )}
                    </div>
                  );
                })}
              </div>
            </section>
          ))}
        </div>
      )}
    </div>
  );
};

export default NotificationSettingsPage;
