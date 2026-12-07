/**
 * 개인정보처리방침. 로그인 없이 열려야 한다(Google Play 등록정보에 이 주소를 넣는다).
 * 앱(DiscPedia Android)과 웹이 같은 방침을 쓴다.
 */

import { CONTACT_EMAIL } from "../constants/contact";

const PRIVACY_OFFICER = "최준서";
const EFFECTIVE_DATE = "2026년 12월 7일";

type Section = { title: string; body: (string | string[])[] };

const sections: Section[] = [
  {
    title: "1. 수집하는 개인정보 항목",
    body: [
      "DiscPedia(이하 '서비스')는 서비스 제공에 필요한 최소한의 개인정보만 수집합니다.",
      [
        "소셜 로그인(카카오·구글): 로그인 제공자가 전달하는 회원 식별자, 이메일, 닉네임(이름), 프로필 사진 주소",
        "서비스 이용 중 직접 입력하는 정보: 음반 리뷰·별점, 컬렉션(보유·위시리스트 음반, 구매가, 상태, 메모), 관심 아티스트, 공연 관람 기록, AI 대화 내용, 알림 설정",
        "앱 푸시 알림: 기기 식별을 위한 푸시 토큰(Firebase Cloud Messaging)",
        "자동으로 생성되는 정보: 서비스 이용 기록, 접속 로그, 로그인 유지를 위한 인증 토큰",
      ],
    ],
  },
  {
    title: "2. 개인정보의 이용 목적",
    body: [
      [
        "회원 식별과 로그인 유지",
        "리뷰·컬렉션·포트폴리오·공연 기록 등 서비스 기능 제공",
        "관심 아티스트 신보·예약판매, 목표가, 시세, 좋아요 등 알림 발송",
        "AI 음악 추천·질의응답 제공",
        "서비스 오류 확인과 부정 이용 방지",
      ],
    ],
  },
  {
    title: "3. 보유 및 이용 기간",
    body: [
      "회원 탈퇴 시 개인정보를 지체 없이 파기합니다. 다만 관계 법령에 따라 보관해야 하는 정보는 해당 기간 동안 보관한 뒤 파기합니다.",
    ],
  },
  {
    title: "4. 개인정보의 제3자 제공",
    body: [
      "서비스는 이용자의 개인정보를 제3자에게 제공하지 않습니다. 다만 이용자가 동의하거나 법령에 따라 요구되는 경우는 예외로 합니다.",
    ],
  },
  {
    title: "5. 개인정보 처리 위탁 및 국외 이전",
    body: [
      "서비스는 원활한 제공을 위해 아래 업체에 개인정보 처리를 위탁하며, 일부는 국외 서버에서 처리됩니다.",
      [
        "Google LLC (미국) — Firebase Cloud Messaging: 푸시 알림 발송(푸시 토큰)",
        "OpenAI, L.L.C. (미국) — AI 음악 추천·질의응답: 사용자 질문, 추천에 필요한 음반명·아티스트·별점·관심 아티스트 요약 (계정 식별정보, 컬렉션 메모, 리뷰 원문은 보내지 않습니다)",
        "Vercel Inc. (미국) — 웹 서비스 호스팅",
      ],
    ],
  },
  {
    title: "6. 이용자의 권리와 행사 방법",
    body: [
      "이용자는 언제든지 자신의 개인정보를 조회·수정하거나 삭제(회원 탈퇴)를 요청할 수 있습니다.",
      `회원 탈퇴는 앱 또는 웹의 My 화면에서 할 수 있으며, ${CONTACT_EMAIL}로 요청할 수도 있습니다. 자세한 방법은 /account-deletion 페이지를 참고하세요.`,
      "앱 푸시 알림은 앱의 알림 설정 또는 기기 설정에서 끌 수 있습니다.",
    ],
  },
  {
    title: "7. 개인정보의 파기 절차 및 방법",
    body: [
      "보유 기간이 끝나거나 처리 목적을 달성한 개인정보는 지체 없이 파기합니다. 전자적 파일은 복구할 수 없는 방법으로 삭제합니다.",
    ],
  },
  {
    title: "8. 개인정보의 안전성 확보 조치",
    body: [
      "통신 구간 암호화(HTTPS), 인증 토큰의 기기 보안 저장소 보관, 접근 권한 최소화 등의 조치를 하고 있습니다.",
    ],
  },
  {
    title: "9. 아동의 개인정보",
    body: [
      "서비스는 만 14세 미만 아동을 대상으로 하지 않으며, 아동의 개인정보를 알면서 수집하지 않습니다.",
    ],
  },
  {
    title: "10. 개인정보 보호책임자",
    body: [[`보호책임자: ${PRIVACY_OFFICER}`, `이메일: ${CONTACT_EMAIL}`]],
  },
  {
    title: "11. 개인정보처리방침의 변경",
    body: [
      "이 방침이 바뀌면 서비스 안에서 공지합니다.",
      `시행일: ${EFFECTIVE_DATE}`,
    ],
  },
];

const PrivacyPolicyPage = () => (
  <main className="min-h-dvh w-full bg-white">
    <article className="mx-auto max-w-2xl px-5 py-10 text-[14px] leading-6 text-gray-700">
      <h1 className="text-2xl font-extrabold text-gray-900">
        DiscPedia 개인정보처리방침
      </h1>
      {sections.map((section) => (
        <section key={section.title} className="mt-8">
          <h2 className="text-base font-bold text-gray-900">{section.title}</h2>
          {section.body.map((block, index) =>
            Array.isArray(block) ? (
              <ul key={index} className="mt-2 list-disc space-y-1 pl-5">
                {block.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            ) : (
              <p key={index} className="mt-2">
                {block}
              </p>
            ),
          )}
        </section>
      ))}
    </article>
  </main>
);

export default PrivacyPolicyPage;
