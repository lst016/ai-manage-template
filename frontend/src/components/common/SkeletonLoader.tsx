import { Skeleton } from 'antd'

interface SkeletonLoaderProps {
  type?: 'page' | 'card' | 'table' | 'list'
  count?: number
}

/**
 * 骨架屏加载组件
 * 支持多种类型：page、card、table、list
 */
export function SkeletonLoader({ type = 'page', count = 1 }: SkeletonLoaderProps) {
  if (type === 'page') {
    return (
      <div style={{ padding: 16 }}>
        <Skeleton active paragraph={{ rows: 8 }} />
      </div>
    )
  }

  if (type === 'card') {
    return (
      <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap' }}>
        {Array.from({ length: count }).map((_, i) => (
          <Skeleton
            key={i}
            active
            avatar
            paragraph={{ rows: 3 }}
            style={{ width: 300 }}
          />
        ))}
      </div>
    )
  }

  if (type === 'table') {
    return <Skeleton active paragraph={{ rows: 10 }} />
  }

  if (type === 'list') {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        {Array.from({ length: count }).map((_, i) => (
          <Skeleton key={i} active avatar paragraph={{ rows: 2 }} />
        ))}
      </div>
    )
  }

  return <Skeleton active />
}

export default SkeletonLoader
