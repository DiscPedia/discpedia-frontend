import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import Logo from "../../assets/common/Logo.svg";
import AlarmIcon from "../../assets/alarm.svg";
import SettingIcon from "../../assets/setting.svg";
import { getUnreadCount } from "../../apis/notification/notification";

const Header = () => {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const [hasUnread, setHasUnread] = useState(false);

  // 탭을 옮길 때마다(알림 화면에서 돌아올 때 포함) 안 읽은 알림이 있는지 다시 확인한다.
  useEffect(() => {
    let cancelled = false;
    getUnreadCount()
      .then((count) => {
        if (!cancelled) setHasUnread(count > 0);
      })
      .catch(() => {
        // 알림 수를 못 불러와도 헤더는 그대로 쓴다.
      });
    return () => {
      cancelled = true;
    };
  }, [pathname]);

  return (
    <div className="flex h-16 w-full items-center justify-between bg-white px-2">
      <img src={Logo} alt="DiscPedia Logo" className="h-10 w-auto shrink-0" />
      <div className="flex h-full min-w-0 w-full items-center justify-between">
        <div className="flex items-center pl-2">
          <button
            type="button"
            onClick={() => navigate("/home", { replace: true })}
          >
            {/* 380px보다 좁은 화면에서는 오른쪽 버튼 3개가 들어가도록 로고 글자를 줄인다 */}
            <h1 className="font-['Raleway'] text-[32px] leading-none tracking-tight min-[380px]:text-[38px]">
              <span className="text-[#FFD700] font-light">Disc</span>
              <span className="text-[#111111] font-light">Pedia</span>
            </h1>
          </button>
        </div>
        <div className="flex shrink-0 items-center gap-1 pr-1">
          <button
            type="button"
            onClick={() => navigate("/ai-chat")}
            className="flex h-10 items-center justify-center rounded-full bg-black px-3.5 text-sm font-extrabold text-[#FFDC39]"
            aria-label="AI에게 물어보기"
          >
            AI
          </button>
          <button
            type="button"
            onClick={() => navigate("/notifications")}
            className="relative flex h-11 w-11 items-center justify-center rounded-full hover:bg-gray-100"
            aria-label={hasUnread ? "알림 (읽지 않은 알림 있음)" : "알림"}
          >
            <img src={AlarmIcon} alt="" className="h-11 w-11" />
            {hasUnread && (
              <span className="absolute right-1 top-1 h-2.5 w-2.5 rounded-full border-2 border-white bg-[#ED732E]" />
            )}
          </button>
          <button
            type="button"
            onClick={() => navigate("/myPage")}
            className="flex h-11 w-11 items-center justify-center rounded-full hover:bg-gray-100"
            aria-label="settings"
          >
            <img src={SettingIcon} alt="" className="h-11 w-11" />
          </button>
        </div>
      </div>
    </div>
  );
};

export default Header;
