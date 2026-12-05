/**
 * UUID v4. 서버가 UUID 형식을 검증하는 값(clientMessageId 등)에 쓴다.
 * crypto.randomUUID는 보안 컨텍스트(HTTPS·localhost)에서만 있으므로 없으면 getRandomValues로 만든다.
 */
export const createUuid = (): string => {
  if (typeof crypto.randomUUID === "function") return crypto.randomUUID();

  const bytes = crypto.getRandomValues(new Uint8Array(16));
  bytes[6] = (bytes[6] & 0x0f) | 0x40; // version 4
  bytes[8] = (bytes[8] & 0x3f) | 0x80; // variant 10
  const hex = Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join(
    "",
  );
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
};
