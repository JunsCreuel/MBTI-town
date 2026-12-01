import { describe, expect, it } from 'vitest';
import { cleanInsta, parseInstaComments } from './insta';

describe('인스타 댓글 읽기', () => {
  it('줄마다 아이디와 MBTI를 읽는다 (@·대소문자·딸려 온 말 무시)', () => {
    const { entries, skipped } = parseInstaComments('kssommii INFP\n@Soririso intp 10시간 좋아요 1개\nyeon_zl9 · ENTP\n\n답글 보기(1개)\nabc 안녕하세요');
    expect(entries).toEqual([
      { insta: 'kssommii', mbti: 'INFP' },
      { insta: 'soririso', mbti: 'INTP' },
      { insta: 'yeon_zl9', mbti: 'ENTP' },
    ]);
    expect(skipped).toEqual(['답글 보기(1개)', 'abc 안녕하세요']);
  });

  it('같은 아이디는 먼저 나온 것만 쓴다', () => {
    expect(parseInstaComments('a.b INTJ\na.b ENFP').entries).toEqual([{ insta: 'a.b', mbti: 'INTJ' }]);
  });

  it('아이디 모양이 아니면 받지 않는다', () => {
    expect(cleanInsta('@Hello_1.x')).toBe('hello_1.x');
    expect(cleanInsta('한글아이디')).toBeNull();
    expect(cleanInsta('a')).toBeNull();
  });
});
