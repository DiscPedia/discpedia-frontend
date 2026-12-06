import { unwrapData } from "../apiResponse";
import { call } from "../auth/ApiService";

export type Performance = {
  kopisId: string;
  concertName: string;
  startDate: string | null;
  endDate: string | null;
  venue: string | null;
  posterImageUrl: string | null;
};

export type PerformanceDetail = Performance & {
  cast: string | null;
  schedule: string | null;
};

export type PerformanceSearchParams = {
  q?: string;
  startDate?: string;
  endDate?: string;
  page?: number;
  size?: number;
};

export type PerformanceListResponse = {
  items: Performance[];
  page: number;
  size: number;
  hasNext: boolean;
};

export async function getPerformances({
  q = "",
  startDate,
  endDate,
  page = 0,
  size = 10,
}: PerformanceSearchParams = {}): Promise<PerformanceListResponse> {
  const query = new URLSearchParams({ page: String(page), size: String(size) });
  if (q.trim()) query.set("q", q.trim());
  if (startDate) query.set("startDate", startDate);
  if (endDate) query.set("endDate", endDate);
  return unwrapData<PerformanceListResponse>(
    await call(`/api/v1/performances?${query}`, "GET"),
  );
}

export async function getPerformance(
  kopisId: string,
): Promise<PerformanceDetail> {
  return unwrapData<PerformanceDetail>(
    await call(`/api/v1/performances/${encodeURIComponent(kopisId)}`, "GET"),
  );
}
