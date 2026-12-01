import { currentUser } from '@/server/auth';
import { handle } from '@/server/http';
import { getSceneService } from '@/server/scene';

/** 인스타 입주 예약 지우기 (운영자만, 아직 입주하지 않은 것만) */
export async function DELETE(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  return handle(async () => (await getSceneService()).adminInstaDelete(await currentUser(), (await params).id));
}
