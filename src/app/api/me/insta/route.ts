import { currentUser } from '@/server/auth';
import { handle, readJson } from '@/server/http';
import { getSceneService } from '@/server/scene';

export const dynamic = 'force-dynamic';

/** 인스타 입주 코드로 예약된 집을 내 집으로 만든다 */
export async function POST(req: Request) {
  return handle(async () => {
    const { code } = await readJson(req);
    return { profile: await (await getSceneService()).claimInsta(await currentUser(), code) };
  });
}
