// 운영 중 바꿀 수 있어야 하는 값은 코드에 박지 않고 여기에 둔다 (PROJECT_GUIDE.md 3부 2번).

// 마을 (PROJECT_GUIDE.md 3장): 걸어 다니는 3D 마을. 가운데 중앙광장 + 둘레 16유형 마을(기질 그룹이 한 사분면씩), 마을마다 주민의 집.
export const townConfig = {
  /** Colyseus 방 이름 */
  roomName: 'town',
  /** 방(채널)당 정원. 실시간 서버에서는 TOWN_ROOM_CAPACITY 환경변수가 있으면 그 값을 쓴다. */
  roomCapacity: 100,
  /** 클라이언트가 위치를 보내는 최대 빈도 (초당) */
  moveSendHz: 10,
  /** 서버가 상태를 내려보내는 주기 (ms) */
  patchRateMs: 100,
  /** 걷는 속도 (칸/초) */
  walkSpeed: 3.5,
  /** 서버 속도 검사 여유 배수. 네트워크 지연으로 몰려 도착하는 경우를 감안한다. */
  speedTolerance: 1.6,
  /**
   * 서버가 한 번에 받아 주는 이동 거리 (칸). 휴대폰 네트워크가 잠깐 멈췄다가 위치 메시지가 몰려 와도
   * 캐릭터를 뒤로 되돌리지 않게, 1초 남짓 걸은 거리만큼 둔다. 오래 빨리 가는 것은 speedTolerance가 막는다.
   */
  moveBurstTiles: 3.5,
  /** 클라이언트 한 명이 1초에 보낼 수 있는 메시지 수. 넘으면 연결을 끊는다 (네트워크가 몇 초 멈췄다 몰려 와도 넘지 않게). */
  maxMessagesPerSecond: 60,
  /** 다른 사람 캐릭터를 이만큼 늦게 그려서, 띄엄띄엄 도착하는 위치 사이를 고르게 잇는다 (초) */
  remoteDelaySec: 0.15,
  /** 화면이 이 초당 프레임보다 느리면 해상도를 한 단계씩 낮춘다 (휴대폰 끊김 줄이기) */
  minFps: 45,
  /** 응원·박수 동작 길이 (ms) */
  actionDurationMs: 2000,
  /** 폴짝(점프) 한 번 길이 (ms, 점프 동작 길이와 같다). 걸으면서도 뛸 수 있다 */
  jumpMs: 700,
  /** 점프할 때 몸이 솟는 높이 (칸). 동작의 웅크렸다 뛰는 움직임에 더한다 */
  jumpHeight: 0.28,
  /** 클럽 바: 이만큼 마셔도 멀쩡하다 (잔). 그 위로 한 잔마다 조금씩 더 취한다 */
  drinksBeforeTipsy: 2,
  /** 한 잔이 깨는 데 걸리는 시간 (ms). 시간이 지나면 저절로 깬다 (가장 많이 취해도 2분이면 다 깬다) */
  soberMsPerDrink: 30000,
  /** 더 마셔도 이 이상 취하지 않는다 (잔) */
  maxDrinks: 6,
  /** 클럽: 한 사람이 신청하고 다음 신청까지 쉬는 시간 (ms) */
  musicRequestCooldownMs: 5000,
  /** 클럽: 신청곡 대기열에 기다릴 수 있는 곡 수 (채널마다) */
  musicQueueMax: 10,
  /** 클럽: 한 사람이 대기열에 올려 둘 수 있는 곡 수 */
  musicQueuePerPerson: 2,
  /** 낚시 동작 길이 (ms): 던지고 기다렸다가 낚아 올릴 때까지 낚싯대를 들고 있다 (걸으면 끝난다) */
  fishActionMs: 9000,
  /** 강아지 쓰다듬기 동작 길이 (ms): 쪼그려 앉아 쓰다듬는 동안. 강아지가 앉고·눕고·좋아하는 동안(6초, pets.ts) 곁에 있는다 */
  petActionMs: 6000,
  /** 동작·이모티콘 재사용 대기 (ms) */
  emoteCooldownMs: 1200,
  /** 머리 위 이모티콘 표시 시간 (ms) */
  emoteDurationMs: 1800,
  /** 한 화면에 그리는 다른 사람 수 상한 (가까운 순). 저가폰 성능을 위한 값이다. */
  maxVisiblePlayers: 40,
  /** 지도에서 고른 곳으로 바로 가기 재사용 대기 (ms) */
  warpCooldownMs: 1500,
  /** 유형 마을 1동(본섬) 집터 수. 마을 맵 생성기와 집터 배정이 같이 쓴다. */
  lotsPerDistrict: 8,
  /** 2동·3동… 동네 하나의 집터 수 (동네 틀 맵 map.hood). 예전 방식(호수 칸이 없을 때)에만 쓴다. */
  hoodLots: 16,
  /** MBTI 마을 하나의 정원 (집터 8곳의 호수를 다 합친 수). 다 차면 랜드마크가 선다 */
  residentsPerDistrict: 100,
  /** 빌라 한 동의 세대 수 (2~이만큼 살면 빌라, 더 많으면 아파트) */
  villaUnits: 4,
  /** 한 마을에서 열 수 있는 동네 번호 상한 (실시간 서버가 받는 방 이름 검사용) */
  maxHoods: 99,
  /** 실시간 서버 입장 토큰 유효 시간 (초) */
  tokenTtlSeconds: 600,
  /** 집 방 입장 토큰 유효 시간 (초). 짧게 두어 차단·비공개가 바로 듣게 한다 (들어올 때만 쓴다) */
  houseTokenTtlSeconds: 90,
  /** 집 이름표가 보이는 거리 (칸) */
  nameplateDistance: 10,
  /** 지역 잔디에 지역 색을 섞는 정도 (0~1) */
  groundTint: 0.16,
  /** 마을 집 목록(이름표)을 다시 받는 주기 (ms) */
  refreshMs: 60_000,
  /** 집 문 앞에서 "들어가기"가 뜨는 거리 (칸) */
  doorDistance: 1.6,
} as const;

export const cameraConfig = {
  /** 내려다보는 각도 (도). 가까이 당기면 낮아져 하늘이 보이고, 멀리 빼면 높아진다. */
  pitchNearDeg: 16,
  pitchFarDeg: 46,
  /** 화각이 넓으면 화면 가장자리 물체가 기울어 보여서 좁게 둔다 */
  fov: 30,
  distance: 15,
  /** 세로 화면(휴대폰)은 좌우가 좁아서 조금 더 멀리서 본다 */
  portraitDistance: 19,
  minDistance: 8,
  maxDistance: 26,
  /** 전체 지도: 위에서 내려다보는 각도 (도, 90이면 바로 위) */
  mapPitchDeg: 72,
  /**
   * 시점 버튼(단축키 V)이 차례로 고르는 거리. 기본 → 가까이 → 멀리 → 기본…
   * 'normal'의 거리는 화면 방향에 따라 distance / portraitDistance를 쓴다. 가까울수록 낮게 봐서 하늘이 보인다.
   */
  views: [
    { id: 'normal', label: '기본', distance: 0 },
    { id: 'near', label: '가까이', distance: 9 },
    { id: 'far', label: '멀리', distance: 24 },
  ],
  /** 회전 버튼·단축키(Q/E) 한 번에 카메라가 도는 각도 (도) */
  rotateStepDeg: 45,
  /** 화면을 옆으로 끌어서 돌릴 때 1px당 각도 (도). 화면 너비만큼 끌면 반 바퀴 남짓 */
  dragRotateDegPerPx: 0.15,
} as const;

// 마을 놀거리 (PROJECT_GUIDE.md 3장): 열매 따기·운세 열매·낚시
export const playConfig = {
  /** 유형 마을마다 열매 나무 수 (마을 맵 생성기와 서버 검사가 같이 쓴다) */
  fruitTreesPerDistrict: 1,
  /** 나무 하나에서 하루에 따는 열매 수 */
  fruitsPerTree: 3,
  /** 하루 낚시 상한 (화면에 보여 주지 않는다. 자동으로 계속 던지는 것만 막는 넉넉한 값) */
  fishPerDay: 300,
  /** 던졌는데 아무것도 안 걸릴(꽝) 확률 */
  fishMissRate: 0.22,
  /** 황금 고래: 던질 때마다 0.001% (10만 번에 한 번). 낚으면 서버 전체 공지 */
  goldenWhaleChance: 0.00001,
  /** 나무·낚시 자리에서 버튼이 뜨는 거리 (칸) */
  reach: 1.9,
} as const;

/** 게임 코인: 낚시·열매로 모은다 (현금으로 사거나 바꿀 수 없다) */
/** 강아지 키우기 (src/shared/petCare.ts): 하루에 오르는 친밀도와 단계 */
export const petCareConfig = {
  /** 밥 주기 (하루 한 번) */
  feed: 10,
  /** 쓰다듬기 한 번, 하루 petsPerDay번까지 */
  pet: 3,
  petsPerDay: 5,
  /** 마을에서 같이 산책 (하루 한 번, walkTiles칸 넘게 걸으면) */
  walk: 8,
  walkTiles: 60,
  /** 단계마다 필요한 친밀도 (1단계 0부터) */
  levels: [0, 20, 60, 120, 200],
} as const;

/** 주간 낚시 대회: 낚시왕 상 (코인) */
export const fishingCupConfig = {
  prizeCoins: 500,
  /** 순위판에 보이는 사람 수 */
  top: 10,
} as const;

export const coinConfig = {
  /** 물고기 한 마리 값 (흔해요·드물어요·전설·신화·잡동사니) */
  fish: { common: 10, rare: 40, legend: 300, mythic: 10_000, junk: 2 },
  /** 열매 한 개 값 */
  fruit: 5,
  /** 운세 열매 값 */
  fortune: 10,
} as const;

/**
 * MBTI 마을 대항전 (PROJECT_GUIDE.md 3장): 한 주 동안 활동 점수를 내 유형 마을에 모으고 일요일 밤 9시(한국 시간)에 발표한다.
 * 한 주 = 일요일 21시 ~ 다음 일요일 21시. 종류마다 한 사람이 하루에 올릴 수 있는 점수가 정해져 있다 (한 사람이 판을 좌우하지 않게).
 */
export const contestConfig = {
  /** 발표 요일(0 = 일요일)과 시각 (한국 시간) */
  closeDow: 0,
  closeHour: 21,
  points: {
    /** 물고기 한 마리 (흔해요·드물어요·전설·신화·잡동사니) */
    fish: { common: 1, rare: 3, legend: 10, mythic: 50, junk: 0 },
    /** 나무 하나에서 열매 따기, 운세 열매 */
    fruit: 2,
    fortune: 2,
    /** 하루 첫 방문 */
    checkin: 5,
    /** 오늘의 토론: 논거 쓰기, 우리 편 논거 추천, 판정 */
    argument: 5,
    recommend: 1,
    vote: 3,
    /** 상가 점포 사기 */
    shop: 20,
    /** 오늘의 토론에서 이긴 편의 유형 마을 여덟 곳에 하나씩 (마을 점수에 바로 더한다) */
    debateWin: 30,
  },
  /** 종류마다 한 사람이 하루에 올릴 수 있는 점수 */
  dailyCap: { fish: 30, fruit: 20, debate: 20, checkin: 5, market: 20 },
} as const;

/** 상가: 중앙광장 비콘으로 가는 섬의 점포 20칸 (PROJECT_GUIDE.md 3장) */
export const marketConfig = {
  shops: 20,
  /** 점포 값 (코인). 하루 30번쯤 낚시하면 일주일쯤 모은다 */
  price: 3000,
  nameMax: 12,
  introMax: 40,
  /** 점포를 내놓으면 돌려받는 몫 */
  refundRate: 0.5,
  /** 점포 앞 이 거리(칸) 안이면 "점포 보기" 버튼이 뜬다 */
  reach: 1.9,
} as const;

// 나의 방 = 마을 속 내 집의 안 (PROJECT_GUIDE.md 6장)
export const roomConfig = {
  /** 바닥 칸 수 (가로 x, 세로 z). 방 크기 확장은 2차 */
  width: 6,
  depth: 6,
  /**
   * 집 안 크기는 실제 비율에 맞춘다 (바닥 한 칸 = 1m, 가구 모델도 실제 크기: 책상 0.87m, 옷장 1.93m).
   * 1인칭으로 볼 때 사람·가구·강아지가 실제로 보는 것과 비슷한 크기로 보이게 한다.
   * 벽 높이 (m, 천장 높이)
   */
  wallHeight: 2.6,
  /** 집 안 사람(캐릭터) 키 (m). 마을 캐릭터(1.32)보다 크게 그려 가구와 비율을 맞춘다 */
  personHeight: 1.55,
  /** 집 안 강아지 키 (m, 머리 끝까지). 마을에서 데리고 다니는 강아지보다 작다 (실제 작은 개 크기) */
  petHeight: 0.48,
  /** 방 하나에 둘 수 있는 소품 수 */
  maxItems: 60,
  /** 캐릭터 걷는 속도 (칸/초) */
  walkSpeed: 2.2,
  /** 실시간 서버의 방(집 안) 이름. 집마다 따로 열린다 */
  realtimeRoomName: 'house',
  /** 한 집에 같이 있을 수 있는 사람 수 (주인 + 손님) */
  maxPeople: 8,
  /**
   * 카메라. 보기는 1인칭: 내 눈높이에서 방을 바라보고, 화면을 끌면 둘러본다. 들어설 때 현관문이 열리며 걸어 들어온다.
   * 꾸미기와 가입 미리보기(방 전체 보기)는 방 앞쪽 위에서 비스듬히 내려다본다.
   */
  fovDeg: 38,
  /** 방 전체 보기에서 내려다보는 각도 (도) */
  overviewPitchDeg: 52,
  /** 방 전체가 화면(HUD 사이)에 들어오게 맞출 때의 여백 배율 */
  framePadding: 1.06,
  /** 방 전체 보기로 바꿀 때 카메라가 다가오는 시간 (초) */
  enterSec: 1.2,
  /**
   * 1인칭: 눈높이 (m, 사람 키 1.55의 눈 자리), 가로 시야각 (도), 세로 시야각 상한 (도), 처음 내려다보는 각도 (도).
   * 세로 시야각은 가로 시야각에 맞추되 50도~상한. 휴대폰 세로 화면은 상한에 걸린다 (위아래 끝은 메뉴에 가려 휘어 보이지 않는다)
   */
  eyeHeight: 1.45,
  /** 쪼그려 앉았을 때 눈높이 (m, 강아지를 쓰다듬을 때) */
  crouchEyeHeight: 0.95,
  firstPersonHFovDeg: 80,
  firstPersonMaxVFovDeg: 115,
  firstPersonPitchDeg: -12,
  /** 1인칭 카메라를 내 자리보다 바라보는 반대쪽으로 이만큼 뺀다 (칸). 방이 더 넓게 담긴다 (벽은 넘지 않는다) */
  eyeBack: 0.45,
  /** 1인칭으로 들어설 때: 현관문이 열리고 문 밖에서 방 안 내 자리까지 걸어 들어오는 시간 (초) */
  doorEnterSec: 1.8,
  /** 다 들어온 뒤 등 뒤의 현관문이 닫히는 시간 (초) */
  doorShutSec: 0.9,
  /** 끌어서 둘러보는 빠르기 (화면 1px당 라디안), 방향키로 도는 빠르기 (라디안/초) */
  lookPerPx: 0.0055,
  turnSpeed: 2.2,
} as const;

// 기록과 사진 (8장)
export const recordConfig = {
  /** 기록 글자 수 상한 */
  bodyMax: 2000,
  /** 감정 기록 한 줄 상한 */
  lineMax: 120,
  /** 사진: 화면에서 긴 변을 이 크기로 줄여 올린다 (px) */
  photoMaxSide: 1600,
  /** 사진 파일 크기 상한 (바이트) */
  photoMaxBytes: 800 * 1024,
  /**
   * 한 사람이 둘 수 있는 사진 수·전체 용량, 하루에 올릴 수 있는 수.
   * 사진은 DB에 들어가서 한 사람이 마구 올리면 DB가 가득 차 사이트 전체가 멈춘다 (나중에 Supabase Storage로 옮길 것)
   */
  photosMax: 150,
  photoTotalBytes: 40 * 1024 * 1024,
  photosPerDay: 30,
  /** 한 번에 불러오는 기록 수 */
  pageSize: 30,
} as const;

// 소셜 (9장)
export const socialConfig = {
  displayNameMax: 20,
  /** 가입한 뒤 닉네임을 바꿀 수 있는 횟수 (그 뒤로는 바꿀 수 없다) */
  nameChangesMax: 1,
  bioMax: 80,
  /** 주민증 취미 한 줄 */
  hobbyMax: 30,
  guestbookMax: 300,
  /** 마을 지도에서 지역마다 보여 줄 방 수 */
  exploreLimit: 24,
  /** 방명록을 한 번에 보여 줄 수 */
  guestbookPageSize: 30,
  /** 방문 기록을 보여 줄 기간 (일) */
  visitDays: 30,
  /** 한 사람이 하루에 쓸 수 있는 방명록·기록·신고 수 (도배·신고 폭탄 막기) */
  guestbookPerDay: 60,
  recordsPerDay: 50,
  reportsPerDay: 20,
} as const;

// 오늘의 토론: 중앙광장 이벤트 (PROJECT_GUIDE.md 10장). 시간과 숫자는 모두 가안이다.
export const debateConfig = {
  /** 하루 경기 시간표 (한국 시간). 칸 하나가 한 경기다. 하루 1~2경기. */
  slots: [{ opensAt: '00:00', writingEndsAt: '18:00', votingEndsAt: '21:00' }],
  /** 시간표 기준 시간대 (UTC 기준 분). 한국은 +9시간, 서머타임 없음. */
  utcOffsetMinutes: 540,
  /** 논거 한 개 최대 글자 수 */
  argumentMaxLength: 300,
  argumentMinLength: 10,
  /** 한 사람이 한 경기에 낼 수 있는 논거 수 */
  argumentsPerUser: 1,
  /** 팀 대표 논거 수 (팀 안 추천 상위 N개) */
  representativeArgs: 3,
  /**
   * 판정 집계 방식. 모든 주민이 대표 논거 하나를 고르고, 그 논거의 편에 한 표가 간다.
   * byType: 유형마다 같은 무게로 센다 (주민이 많은 유형이 판정을 좌우하지 않게. 성향 대결은 모두가 한쪽 편이라
   * 제 편만 뽑으면 반반이 되고, 상대편 마음을 더 많이 돌린 쪽이 이긴다).
   * none: 표 수 그대로 센다.
   */
  voteNormalization: 'byType' as 'byType' | 'none',
  /** MBTI(= 사는 마을)를 바꾼 뒤 다시 바꿀 수 있을 때까지 (일). 바꾸면 그 유형 마을로 이사한다 */
  mbtiChangeCooldownDays: 7,
  /** 결과 집계가 이 시간(분) 넘게 끝나지 않으면 멈춘 것으로 보고 다시 집계한다 */
  judgingStaleMinutes: 10,
} as const;
