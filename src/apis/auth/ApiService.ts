import { API_BASE_URL } from "./api-config";

type CallOptions = {
  skipAuth?: boolean;
};

/**
 * 서버가 2xx가 아닌 응답을 줬을 때 던진다. 메시지는 예전과 같고,
 * 화면에서 분기할 수 있게 상태 코드와 서버 오류 코드(`data.errorCode`)를 담는다.
 */
export class ApiError extends Error {
  readonly status: number;
  readonly errorCode?: string;

  constructor(status: number, statusText: string, errorCode?: string) {
    super(statusText || `HTTP ${status}`);
    this.name = "ApiError";
    this.status = status;
    this.errorCode = errorCode;
  }
}

const readErrorCode = async (response: Response) => {
  try {
    const body = await response.json();
    const code = body?.data?.errorCode;
    return typeof code === "string" ? code : undefined;
  } catch {
    return undefined;
  }
};

export async function call(
  api: string,
  method: string,
  request?: unknown,
  option?: CallOptions,
) {
  const accessToken = localStorage.getItem("accessToken");

  const headers = new Headers();
  headers.set("Content-Type", "application/json");
  if (accessToken && !option?.skipAuth) {
    headers.set("Authorization", `Bearer ${accessToken}`);
  }

  const url = `${API_BASE_URL}${api}`;
  const options: RequestInit = {
    method,
    headers,
  };

  if (request !== undefined && request !== null) {
    options.body = JSON.stringify(request);
  }

  try {
    const response = await fetch(url, options);

    if (!response.ok) {
      throw new ApiError(
        response.status,
        response.statusText,
        await readErrorCode(response),
      );
    }

    if (response.status === 204) return null;

    return await response.json();
  } catch (err) {
    console.error(err);
    throw err;
  }
}
