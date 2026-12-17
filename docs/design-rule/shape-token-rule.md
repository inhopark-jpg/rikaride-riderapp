# Shape Token 적용 규칙

> **다루는 것** — spacing / radius 토큰 선택. 숫자 스텝 전에 의미 기반 토큰(`surface-margin`·`viewport-margin` 등) 을 먼저 확인. 기기 자세(카메라 위치) 모드와 화면 가장자리 여백(§6). 아이콘 크기는 별도 `icon-frame` 컬렉션 (§3).
> **관련 룰북** — `color-token-rule.md`, `icon-frame-rule.md`
> **소비 제약** — primitive 참조 금지. `icon-frame` 컬렉션 변수는 `icon-frame-rule.md` 대로 `icon-frame-*` 컴포넌트를 통해서만 소비.

**값이 아니라 의미와 사용 규칙만 다룹니다.** 실제 spacing/radius/size 숫자는 하드코딩하지 않습니다 — 프로젝트의 `design-tokens.json`이 항상 유일한 진실의 원천입니다.

> **적용 범위 / 전제**: 새 Figma 파일이 이 문서에 설명된 **컬렉션 구조와 토큰 이름(경로)까지 동일**한 토큰 라이브러리를 쓸 때 유효합니다. 파일이 바뀌면 같은 토큰 이름의 **값**(색상, 수치 등)은 달라질 수 있고 그건 정상입니다 — 값은 항상 그 프로젝트에서 새로 추출한 `design-tokens.json`을 따릅니다. 하지만 **토큰 이름 자체가 다르면**(예: `interactive/primary/surface/default` 대신 `button/main/background/base-color`) 이 룰북을 적용하지 마세요.

## 0. 체크리스트

1. `shape-primitive` / `shape-semantic` 두 컬렉션이 있는지 확인한다 (이 프로젝트는 **2단계 구조**).
2. 아이콘 크기가 필요하면 `shape-*`가 아니라 `icon-frame-*` 컴포넌트를 쓴다 (§3).
3. 값은 항상 `design-tokens.json`에서 조회한다.
4. 인스턴스의 크기를 바꿨다면, 메인이 그 치수를 정의(토큰·FILL·HUG)하지 않은 경우인가 → §5
5. 화면 가장자리 여백을 쓰는 틀(화면 전체를 차지하는 컴포넌트)에 `shape-semantic` 모드를 그 기기 자세에 맞게 지정했는가 → §6

## 1. 2단계 구조 — `shape-primitive` → `shape-semantic`

```
shape-primitive  ← spacing/radius/size 원자 단위 숫자 스케일
shape-semantic   ← 의미 있는 이름으로 재포장된 토큰. 전부 shape-primitive를 참조(alias)함
```

**원칙: 컴포넌트/코드에서는 `shape-semantic`을 우선 사용한다.** `shape-semantic`은 "이 숫자가 왜 이 값인지"를 이름에 담고 있어서(예: 여백 관련 용도별 이름), 나중에 디자인이 바뀌어도 코드의 의미가 안 깨집니다.

### `shape-semantic`에만 있는, description 있는 특별 토큰들

일반 숫자 스텝(`spacing/global/spacing-N`)과 별개로, **용도가 이름에 명시된 토큰**이 존재합니다 (실제 description 기반):

| 패턴 | 의미 |
|---|---|
| `spacing/viewport-margin/{top\|bottom\|left\|right}/base` | 화면 끝 ~ 콘텐츠(또는 고정 UI) 사이의 **기기 안전 여백** — 카메라·상태 바·홈 인디케이터처럼 하드웨어·시스템이 정하는 거리. 기기 자세 모드마다 값이 다르다 (§6) |
| `spacing/surface-margin/base` | 화면 전체를 차지하는 면(페이지·바텀시트 등)의 좌우 끝 ~ 콘텐츠 사이의 **기본 패딩**. 기기 안전 여백 안쪽에 더해지는 디자인 여백 |
| `spacing/surface-margin/high` | dialog·card처럼 하위 요소를 감싸는, 한 단계 떠 있는 **부모 컨테이너의 기본 패딩** |
| `size/viewport-side-rail/base` | 카메라 쪽 가장자리를 따라 놓이는 세로 레일의 폭(카메라 영역 포함). 레일이 없는 모드에서는 0 |
| `radius/surface-radius/base` | dialog·card 등 **부모 컨테이너의 기본 모서리 둥글기** |
| `radius/surface-radius/low` | 부모 컨테이너 **내부 하위 요소**의 기본 모서리 둥글기 |

→ **두 여백을 섞지 마세요.** `viewport-margin` 은 기기가 정하고 `surface-margin` 은 디자인이 정합니다. 화면 가장자리에서 콘텐츠까지의 거리는 둘을 더한 값입니다. 새 다이얼로그/카드/바텀시트 같은 "컨테이너 안에 컨테이너가 있는" 구조를 만들 때는, 숫자 스텝을 직접 고르지 말고 **이 의미 기반 토큰이 있는지부터 확인**하세요.

## 2. 일반 `spacing`/`radius`/`size` 숫자 스텝

용도가 명시 안 된 나머지 토큰들은 그냥 숫자 눈금입니다 — 필요한 크기에 제일 가까운 스텝을 가져다 씁니다. `radius-full`(또는 `full`이 붙은 토큰)은 완전한 pill/원형용 특수값입니다.

## 3. 아이콘 크기 — `shape-*` 가 아니라 `icon-frame` 컬렉션

아이콘 크기는 `shape-*` 에서 고르지 않습니다. 별도의 **`icon-frame` 컬렉션**(`icon-size/*`, `icon-line-height/*`, `size-N` 모드)이 정하고, 이 변수들은 `icon-frame-*` 컴포넌트에만 바인딩되어 있습니다. 아이콘이 필요하면 `icon-frame-*` 인스턴스를 놓고 모드를 고릅니다 — 컬렉션 구조, 컴포넌트·모드 선택 규칙은 `icon-frame-rule.md` 에 있습니다.

## 4. 치트시트

| 하고 싶은 것 | 참고할 곳 |
|---|---|
| 다이얼로그/카드 등 떠 있는 컨테이너의 패딩·모서리 | `spacing/surface-margin/high`, `radius/surface-radius/*` |
| 페이지·바텀시트 등 화면 전체 면의 좌우 패딩 | `spacing/surface-margin/base` |
| 화면 가장자리 기기 안전 여백 | `spacing/viewport-margin/{top\|bottom\|left\|right}/base` + 모드 (§6) |
| 일반 요소 간 gap | `shape-semantic`의 일반 spacing 스텝 |
| 완전히 동그란/캡슐형 요소 | `radius-full` |
| 텍스트 옆에 나란히 놓는 아이콘 | `icon-frame-rule.md` — 같은 카테고리의 `icon-frame-*` + 모드 `size-{텍스트 스텝}` |
| 텍스트 없이 단독으로 쓰는 아이콘 | `icon-frame-standalone` (`icon-frame-rule.md`) |

---

## 5. 인스턴스의 크기 — 메인이 정의했는지가 기준

인스턴스의 width·height·min/max 를 바꿔도 되는지는 **메인 컴포넌트가 그 치수를 의도적으로 정의했는지**로 정한다.

| 메인 컴포넌트의 그 치수 | 뜻 | 인스턴스에서 |
|---|---|---|
| `size/*` 토큰 바인딩, 또는 FILL / HUG | 디자이너가 정의함 | 바꾸지 않는다 (다른 토큰·sizing 으로 덮어쓰지 않음) |
| 리터럴 숫자 | 정의하지 않음 — 사용처가 정할 자리 | 자유: `size/*` 토큰 바인딩, FILL, HUG 어느 것이든 |

- 치수마다 따로 본다. 예: 버튼 스켈레톤의 width 는 리터럴(사용처가 HUG·FILL·고정 토큰 중 선택), min-width 는 `size/*` 바인딩(바꾸지 않음).
- 그래서 메인에서 의도한 치수는 반드시 토큰이나 FILL/HUG 로 표시한다 — 리터럴로 두면 "정하지 않음"으로 읽힌다.

---

## 6. 기기 자세 모드와 화면 가장자리

`shape-semantic` 은 **기기 자세 모드**를 가진다. 모드는 기기 이름이 아니라 **하드웨어(카메라)가 화면의 어느 가장자리에 있는가**로 나눈다. 새 기기가 생겨도 같은 자세면 같은 모드를 쓴다.

| 모드 | 뜻 |
|---|---|
| `camera-top` | 카메라가 위쪽 가장자리에 있다 (일반 폰 세로 등) |
| `camera-right` / `camera-left` | 카메라가 오른쪽/왼쪽 가장자리에 있다. 그쪽 `viewport-margin` 과 `viewport-side-rail` 에 값이 있다 |
| `camera-none` | 화면 가장자리에 카메라가 없다 |

- 모드는 **화면 전체를 차지하는 틀의 서브트리에 지정**한다. 그 안의 컴포넌트는 따로 지정하지 않아도 같은 모드 값을 따른다 (지역 오버라이드의 원리는 `color-token-rule.md` §10). 화면마다 여백 숫자를 맞추지 않는다.
- **면은 화면 끝까지, 내용은 기기 안전 여백 안쪽.** 지도·사진·바텀시트 배경처럼 화면을 채우는 면은 `viewport-margin` 을 무시하고 가장자리까지 그린다. 그 면 안의 글자·버튼·목록은 `viewport-margin`(+ 필요하면 `surface-margin`)만큼 띄운다. 면과 내용을 다른 컴포넌트로 나누지 않는다 — 내용은 면 안에서 패딩으로 띄워서, 면이 움직이면 함께 움직인다.
- 지도 위 마커처럼 **면의 일부인 그래픽**은 면을 따라 가장자리까지 간다. 띄우는 것은 사용자가 읽거나 누르는 요소다.
