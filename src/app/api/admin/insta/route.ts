import { currentUser } from '@/server/auth';
import { handle, readJson } from '@/server/http';
import { getSceneService } from '@/server/scene';

export const dynamic = 'force-dynamic';

/** 인스타 입주 예약 목록 (운영자만) */
export async function GET() {
  return handle(async () => (await getSceneService()).adminInstaList(await currentUser()));
}

/** 붙여 넣은 댓글 미리보기 (commit이 true면 예약까지) */
export async function POST(req: Request) {
  return handle(async () => {
    const { text, commit } = await readJson(req);
    return (await getSceneService()).adminInstaReserve(await currentUser(), text, commit);
  });
}
