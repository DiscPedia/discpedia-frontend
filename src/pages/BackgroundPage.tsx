import { Outlet } from "react-router-dom";
import BottomNav from "../components/common/BottomNav";
import Header from "../components/common/Header";

/**
 * 탭 화면 레이아웃. 화면 높이에 맞추고 가운데만 스크롤해서
 * 상단바와 하단 탭이 항상 같은 자리에 고정되게 한다.
 */
const BackgroundPage = () => (
  <div className="flex h-dvh w-full flex-col overflow-hidden">
    <div className="w-full shrink-0">
      <Header />
    </div>
    <div className="flex min-h-0 w-full flex-1 flex-col overflow-y-auto scrollbar-hide">
      <Outlet />
    </div>
    <BottomNav />
  </div>
);

export default BackgroundPage;
