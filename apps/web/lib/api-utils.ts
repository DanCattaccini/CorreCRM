import { auth } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import { getWorkspaceId } from "@/lib/auth";

export async function withAuth<T>(
  handler: (workspaceId: string, userId: string) => Promise<NextResponse<T>>
): Promise<NextResponse<T | { error: string }>> {
  try {
    const { userId } = await auth();
    if (!userId) {
      return NextResponse.json({ error: "Não autorizado" }, { status: 401 });
    }
    const workspaceId = await getWorkspaceId(userId);
    return handler(workspaceId, userId);
  } catch (e) {
    console.error(e);
    return NextResponse.json(
      { error: e instanceof Error ? e.message : "Erro interno" },
      { status: 500 }
    );
  }
}

export function jsonResponse<T>(data: T, status = 200) {
  return NextResponse.json(data, { status });
}

export function parseSearchParams(
  searchParams: URLSearchParams
): { page: number; pageSize: number; search?: string } {
  const page = Math.max(1, parseInt(searchParams.get("page") ?? "1", 10));
  const pageSize = Math.min(50, Math.max(1, parseInt(searchParams.get("pageSize") ?? "20", 10)));
  const search = searchParams.get("search")?.trim() || undefined;
  return { page, pageSize, search };
}
