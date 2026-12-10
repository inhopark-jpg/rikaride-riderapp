/**
 * 네이티브 전환 번역표 — Figma `Motion` 페이지 `native-motion` 표의 사본이다. 칩 이름·쓰는 때는 디자인이 정하므로
 * Figma 표가 기준이고, 이 파일은 손으로 맞춘다. 플랫폼 칸은 프레임워크 코드가 아니라 그 전환을 플랫폼에서 부르는 이름이다.
 */
export interface NativeTransition {
  /** Figma 전환 칩 이름 (`.transition-navigate`·`.transition-overlay` 의 variant 값). */
  chip: string
  /** 이 칩을 쓰는 상황. 이 밖에서는 쓰지 않는다. */
  when: string
  /** 보이는 움직임 — 두 플랫폼 공통. */
  motion: string
  /** 플랫폼이 설정으로 열어 둔 값. 바꿔도 네이티브이고 navigation-indicator 의 비고 줄에 적는다. */
  adjustable: string
  ios: string
  android: string
}

export const NATIVE_TRANSITIONS: NativeTransition[] = [
  {
    chip: 'instant',
    when: '전환 없이 바로 바뀔 때',
    motion: '바로 바뀐다',
    adjustable: '—',
    ios: '애니메이션 없이 전환',
    android: '애니메이션 없이 전환',
  },
  {
    chip: 'page.slide-in',
    when: '다음 단계 화면으로 들어갈 때',
    motion: '새 화면이 오른쪽에서 밀려 들어온다. 뒤로 가면 반대로 나간다',
    adjustable: '—',
    ios: '내비게이션 push',
    android: 'Material Shared Axis X',
  },
  {
    chip: 'page.fade',
    when: '단계 관계가 없는 화면으로 바뀔 때',
    motion: '앞 화면이 사라지며 새 화면이 서서히 나타난다',
    adjustable: '—',
    ios: 'cross dissolve',
    android: 'Material Fade Through',
  },
  {
    chip: 'overlay.dialog',
    when: '확인·경고 dialog 가 뜰 때',
    motion: '플랫폼 기본 dialog 처럼 나타나고 닫힌다',
    adjustable: '—',
    ios: 'alert',
    android: 'Material dialog',
  },
  {
    chip: 'overlay.bottomsheet',
    when: 'bottom sheet 가 올라올 때',
    motion: '아래에서 올라오고, 닫히면 내려간다',
    adjustable: '멈추는 높이 — 화면 비율이나 고정 높이, 여러 단계 가능',
    ios: 'sheet',
    android: 'Material bottom sheet',
  },
]
