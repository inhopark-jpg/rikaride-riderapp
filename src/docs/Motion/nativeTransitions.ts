/**
 * 네이티브 전환 번역표 — Figma `Motion` 페이지 `native-motion` 표의 사본이다. 칩 이름·쓰는 때는 디자인이 정하므로
 * Figma 표가 기준이고, 이 파일은 손으로 맞춘다. 플랫폼 칸은 "보이는 모습 · 구현 이름" 순서다.
 */
export interface NativeTransition {
  /** Figma 전환 칩 이름 (`.transition-navigate`·`.transition-overlay` 의 variant 값). */
  chip: string
  /** 이 칩을 쓰는 상황. 이 밖에서는 쓰지 않는다. */
  when: string
  ios: string
  android: string
}

export const NATIVE_TRANSITIONS: NativeTransition[] = [
  {
    chip: 'instant',
    when: '전환 없이 바로 바뀔 때',
    ios: '바로 바뀜 · animated: false',
    android: '바로 바뀜 · EnterTransition.None',
  },
  {
    chip: 'page.enter.stack',
    when: '다음 단계 화면으로 들어갈 때',
    ios: '오른쪽에서 밀려 들어옴 · NavigationStack push',
    android: '서서히 바뀜 · NavController.navigate (Navigation 기본)',
  },
  {
    chip: 'page.exit.stack',
    when: 'stack 으로 들어온 화면에서 뒤로 나올 때',
    ios: '오른쪽으로 밀려 나감 · NavigationStack pop',
    android: '서서히 바뀜 · popBackStack (Navigation 기본)',
  },
  {
    chip: 'overlay.enter.dialog',
    when: '확인·경고 dialog 가 뜰 때',
    ios: '기본 등장 · .alert',
    android: '기본 등장 · M3 AlertDialog',
  },
  {
    chip: 'overlay.exit.dialog',
    when: 'dialog 가 닫힐 때',
    ios: '기본 닫힘 · .alert',
    android: '기본 닫힘 · M3 AlertDialog',
  },
  {
    chip: 'overlay.enter.bottomsheet',
    when: 'bottom sheet 가 올라올 때',
    ios: '아래에서 올라옴 · .sheet + presentationDetents',
    android: '아래에서 올라옴 · M3 ModalBottomSheet',
  },
  {
    chip: 'overlay.exit.bottomsheet',
    when: 'bottom sheet 가 닫힐 때',
    ios: '아래로 내려감 · .sheet',
    android: '아래로 내려감 · M3 ModalBottomSheet',
  },
  {
    chip: 'overlay.enter.tooltip',
    when: 'tooltip 이 뜰 때',
    ios: '기본 등장 · .popover / TipKit .popoverTip',
    android: '기본 등장 · M3 TooltipBox',
  },
  {
    chip: 'overlay.exit.tooltip',
    when: 'tooltip 이 닫힐 때',
    ios: '기본 닫힘 · .popover / TipKit .popoverTip',
    android: '기본 닫힘 · M3 TooltipBox',
  },
]
