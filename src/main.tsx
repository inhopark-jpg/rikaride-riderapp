import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { MotionConfig } from 'motion/react'
import App from './App.tsx'
import './index.css'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    {/* OS '동작 줄이기'가 켜지면 Motion 컴포넌트의 크기·위치 모션을 바로 바꾼다 (.storybook/preview.ts 와 같음). */}
    <MotionConfig reducedMotion="user">
      <App />
    </MotionConfig>
  </StrictMode>,
)
