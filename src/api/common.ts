import { API_BASE_URL } from "@/config";

export type Options = {
  url: string;
  method?: "GET" | "POST" | "PUT" | "DELETE" | "PATCH";
  headers?: Record<string, string>;
  params?: Record<string, string | string[] | boolean>;
  data?: unknown;
  responseType?: string;
  cookie?: string;
  revalidate?: number;
  cache?: RequestCache;
};

export class RequestError extends Error {
  public status: number;

  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
}

export function buildRequest({
  url,
  method = "GET",
  headers,
  params,
  data,
  revalidate,
  cache,
}: Options): Request {
  const apiAddress = API_BASE_URL;
  const address = `${apiAddress}/api${url}${toQuery(params)}`;
  const _method = method.toUpperCase();

  const tags = url.split("/");

  return new Request(address, {
    method: _method,
    mode: "cors",
    credentials: "include",
    headers,
    body: buildPayload(data),
    cache,
    next: {
      tags,
      revalidate,
    },
  });
}

export async function buildResult<T>(response: Response): Promise<T> {
  if (!response.ok) {
    const data = await response.json().catch(() => undefined);
    const fallback = `${response.status} ${response.statusText}`;

    throw new RequestError(data?.message ?? fallback, response.status);
  }

  // NOTE: The API code generator returns empty responses where there is no
  // response type specified with a content type so this is the easy way to
  // escape that code path and exit easily.
  if (response.headers.get("content-length") === "0") {
    return undefined as T;
  }

  if (response.headers.get("content-type")?.includes("json")) {
    return response.json();
  }

  return response.blob() as T;
}

const buildPayload = (data: unknown) => {
  if (!data) {
    return undefined;
  }

  if (data instanceof File || data instanceof Blob) {
    return data;
  }

  if (typeof data === "string") {
    return data;
  }

  return JSON.stringify(data);
};

const toQuery = (params?: Record<string, string | string[] | boolean>) => {
  if (!params) {
    return "";
  }

  const searchParams = new URLSearchParams();

  Object.entries(params).forEach(([key, value]) => {
    if (Array.isArray(value)) {
      value.forEach((v) => searchParams.append(key, v));
    } else if (typeof value === "boolean") {
      searchParams.append(key, value ? "true" : "false");
    } else {
      searchParams.append(key, value);
    }
  });

  const query = searchParams.toString();
  return query ? `?${query}` : "";
};
