import displayIcon from "../assets/display.svg";
import kakaoIcon from "../assets/kakao-symbol.svg";
import googleIcon from "../assets/google-g.svg";
import { useState } from "react";
import { Navigate } from "react-router-dom";
import { startOAuthLogin } from "../apis/auth/auth";
import { consumeSessionExpired } from "../apis/auth/token";
import { useIsAuthenticated } from "../hooks/useIsAuthenticated";

const LoginPage = () => {
  const isLoggedIn = useIsAuthenticated();
  const [sessionExpired] = useState(consumeSessionExpired);

  // 이미 로그인했으면 로그인 화면을 보여주지 않는다.
  if (isLoggedIn) return <Navigate to="/home" replace />;

  return (
    <main className="flex h-dvh w-full flex-col items-center justify-between bg-[#f3f3f3] px-5 py-10">
      <section className="flex flex-1 flex-col items-center justify-center">
        <img
          src={displayIcon}
          alt="DiscPedia 로고"
          className="h-[64px] w-[64px]"
        />
        <h1 className="mt-3 text-[36px] font-bold leading-none text-black">
          DiscPedia
        </h1>
        <p className="mt-2 text-[14px] text-[#707070]">
          당신만의 음악 컬렉션을 채워보세요
        </p>
      </section>
      <section className="w-full max-w-[360px] space-y-3 pb-6">
        {sessionExpired ? (
          <p
            role="status"
            className="rounded-[12px] bg-white px-4 py-3 text-center text-[13px] text-[#707070]"
          >
            로그인이 만료됐어요. 다시 로그인해 주세요.
          </p>
        ) : null}
        <button
          type="button"
          onClick={() => startOAuthLogin("kakao")}
          className="flex h-[48px] w-full items-center justify-center gap-4 rounded-[12px] bg-[#FEE500]"
        >
          <img
            src={kakaoIcon}
            alt="카카오로 시작하기"
            className="h-[18px] w-[18px]"
          />
          <p>카카오로 시작하기</p>
        </button>
        <button
          type="button"
          onClick={() => startOAuthLogin("google")}
          className="flex h-[48px] w-full items-center justify-center gap-4 rounded-[12px] bg-white border border-[#E6E6E6]"
        >
          <img
            src={googleIcon}
            alt="구글로 시작하기"
            className="h-[18px] w-[18px]"
          />
          <p>구글로 시작하기</p>
        </button>
      </section>
    </main>
  );
};

export default LoginPage;
