import { Spin } from 'antd'

/**
 * 全屏加载回退组件
 * 用于路由懒加载时的 loading 状态
 */
export function LoadingFallback({ tip = '加载中...' }: { tip?: string }) {
  return (
    <div
      style={{
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        height: '100vh',
      }}
    >
      <Spin size="large" tip={tip} />
    </div>
  )
}

export default LoadingFallback
