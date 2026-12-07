import { useLocation, useNavigate } from "react-router-dom";
import homeIcon from "../../assets/home.svg";
import searchIcon from "../../assets/search.svg";
import collectionIcon from "../../assets/collection.svg";
import myIcon from "../../assets/my.svg";

const menus = [
  { path: "/home", label: "홈", icon: homeIcon },
  { path: "/search", label: "탐색", icon: searchIcon },
  { path: "/collection", label: "컬렉션", icon: collectionIcon },
  { path: "/myPage", label: "My", icon: myIcon },
];

/** 마이페이지에서 들어가는 화면(관람 기록 등)은 My 탭을 켠다. */
const getActivePath = (pathname: string) => {
  const matched = menus.find((menu) => pathname.startsWith(menu.path));
  if (matched) return matched.path;
  if (pathname.startsWith("/concert-records")) return "/myPage";
  return "/home";
};

/**
 * 하단 탭. 스크롤 영역 밖(레이아웃 맨 아래)에 두어 화면에 고정된다.
 * 탭 화면과 관람 기록 화면이 같은 컴포넌트를 쓴다.
 */
const BottomNav = () => {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const activePath = getActivePath(pathname);

  return (
    <nav
      aria-label="하단 탭"
      className="flex h-16 w-full shrink-0 items-center justify-between border-t border-black/5 bg-white pb-[env(safe-area-inset-bottom)]"
    >
      {menus.map((menu) => {
        const isActive = activePath === menu.path;
        return (
          <button
            key={menu.path}
            type="button"
            aria-current={isActive ? "page" : undefined}
            onClick={() => {
              if (menu.path !== pathname) navigate(menu.path);
            }}
            className={`flex h-full flex-1 flex-col items-center justify-center gap-1 transition-colors ${
              isActive ? "text-black" : "text-gray-400"
            }`}
          >
            <img
              src={menu.icon}
              alt=""
              className={`h-5 w-5 transition-opacity ${
                isActive ? "opacity-100" : "opacity-50"
              }`}
            />
            <span
              className={`text-[10px] leading-none ${
                isActive ? "font-semibold" : "font-normal"
              }`}
            >
              {menu.label}
            </span>
          </button>
        );
      })}
    </nav>
  );
};

export default BottomNav;
