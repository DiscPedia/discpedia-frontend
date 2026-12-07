import { useRouteError } from "react-router-dom";

/** 화면을 그리다 예상치 못한 오류가 났을 때 보여 주는 안내. */
const ErrorPage = () => {
  const error = useRouteError();
  console.error(error);

  return (
    <main className="flex min-h-dvh w-full flex-col items-center justify-center bg-page px-6 text-center">
      <h1 className="text-lg font-bold text-gray-900">
        화면을 불러오지 못했어요
      </h1>
      <p className="mt-2 text-sm leading-relaxed text-gray-600">
        잠시 후 다시 시도해 주세요. 문제가 계속되면 홈에서 다시 들어와 주세요.
      </p>
      <div className="mt-6 flex w-full max-w-xs gap-2">
        <button
          type="button"
          onClick={() => window.location.assign("/home")}
          className="h-11 flex-1 rounded-xl bg-white text-sm font-semibold text-gray-700 ring-1 ring-gray-200"
        >
          홈으로
        </button>
        <button
          type="button"
          onClick={() => window.location.reload()}
          className="h-11 flex-1 rounded-xl bg-gray-900 text-sm font-semibold text-white"
        >
          다시 시도
        </button>
      </div>
    </main>
  );
};

export default ErrorPage;
