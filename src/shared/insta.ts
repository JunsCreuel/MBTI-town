// 인스타 입주 예약: 댓글을 붙여 넣은 글에서 (아이디, MBTI)를 읽는다. 서버(예약)와 운영 화면(미리보기)이 같이 쓴다.
import { isMbtiType, type MbtiType } from '../design/mbti';

export interface InstaEntry {
  insta: string;
  mbti: MbtiType;
}

const ID = /^@?([a-z0-9._]{2,30})$/i;
/** 인스타 댓글 화면을 통째로 복사하면 딸려 오는 말 (아이디로 읽지 않는다) */
const NOISE = /^(좋아요|답글|번역|보기|달기|시간|분|일|주|\d+[시간분일주]+|\d+개?)$/;

/** 인스타 아이디를 저장 형태로 (@ 없이 소문자). 아이디가 아니면 null */
export function cleanInsta(raw: string): string | null {
  const m = ID.exec(raw.trim());
  return m ? m[1].toLowerCase() : null;
}

/**
 * 붙여 넣은 댓글에서 줄마다 "아이디 MBTI"를 읽는다 ("@abc INTP", "abc · intp", "abc INTP 9시간" 모두).
 * MBTI가 없는 줄, 아이디가 없는 줄은 skipped로 돌려준다. 같은 아이디가 두 번 나오면 먼저 나온 것을 쓴다.
 */
export function parseInstaComments(text: string): { entries: InstaEntry[]; skipped: string[] } {
  const entries: InstaEntry[] = [];
  const skipped: string[] = [];
  const seen = new Set<string>();
  for (const line of text.split(/\r?\n/)) {
    const words = line.split(/[\s·,|:/]+/).filter(Boolean);
    if (!words.length) continue;
    const mbtiWord = words.find((w) => isMbtiType(w.toUpperCase()));
    const idWord = words.find((w) => w !== mbtiWord && !NOISE.test(w) && cleanInsta(w));
    const insta = idWord ? cleanInsta(idWord) : null;
    if (!mbtiWord || !insta) {
      if (line.trim()) skipped.push(line.trim().slice(0, 60));
      continue;
    }
    if (seen.has(insta)) continue;
    seen.add(insta);
    entries.push({ insta, mbti: mbtiWord.toUpperCase() as MbtiType });
  }
  return { entries, skipped };
}
