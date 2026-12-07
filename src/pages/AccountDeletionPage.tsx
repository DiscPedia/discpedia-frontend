import { CONTACT_EMAIL } from "../constants/contact";

/**
 * 회원 탈퇴 안내. 로그인 없이 열린다 (Google Play '계정 삭제 URL'에 이 주소를 넣는다).
 */
const AccountDeletionPage = () => (
  <main className="min-h-dvh w-full bg-white">
    <article className="mx-auto max-w-2xl px-5 py-10 text-[14px] leading-6 text-gray-700">
      <h1 className="text-2xl font-extrabold text-gray-900">
        DiscPedia 회원 탈퇴 안내
      </h1>
      <p className="mt-3">
        DiscPedia 계정과 계정에 연결된 모든 데이터를 삭제하는 방법입니다.
      </p>

      <section className="mt-8">
        <h2 className="text-base font-bold text-gray-900">
          앱 또는 웹에서 직접 탈퇴
        </h2>
        <ol className="mt-2 list-decimal space-y-1 pl-5">
          <li>
            DiscPedia 앱 또는 웹(discpedia-frontend.vercel.app)에 로그인합니다.
          </li>
          <li>하단의 My 탭으로 이동합니다.</li>
          <li>화면 맨 아래 '회원 탈퇴'를 누르고 확인합니다.</li>
        </ol>
      </section>

      <section className="mt-8">
        <h2 className="text-base font-bold text-gray-900">이메일로 요청</h2>
        <p className="mt-2">
          로그인할 수 없다면{" "}
          <a
            href={`mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent("DiscPedia 회원 탈퇴 요청")}`}
            className="font-semibold text-gray-900 underline"
          >
            {CONTACT_EMAIL}
          </a>
          로 가입한 로그인 방식(카카오 또는 구글)과 닉네임을 적어 보내 주세요.
          본인 확인 후 7일 이내에 처리합니다.
        </p>
      </section>

      <section className="mt-8">
        <h2 className="text-base font-bold text-gray-900">삭제되는 데이터</h2>
        <p className="mt-2">
          탈퇴하면 아래 데이터가 즉시 영구 삭제되며 되돌릴 수 없습니다.
        </p>
        <ul className="mt-2 list-disc space-y-1 pl-5">
          <li>계정 정보 (로그인 식별자, 이메일, 닉네임, 프로필 사진 주소)</li>
          <li>작성한 리뷰·별점과 리뷰 좋아요</li>
          <li>컬렉션·위시리스트, 포트폴리오 기록</li>
          <li>관심 아티스트, 공연 관람 기록</li>
          <li>AI 대화와 추천 기록</li>
          <li>알림, 알림 설정, 푸시 알림 기기 정보</li>
        </ul>
        <p className="mt-2">
          관계 법령에 따라 보관해야 하는 정보가 있으면 해당 기간 동안만 보관한
          뒤 삭제합니다.
        </p>
      </section>
    </article>
  </main>
);

export default AccountDeletionPage;
