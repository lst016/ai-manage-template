import React from 'react'
import ErrorBoundary from '@/components/common/ErrorBoundary'

interface Props {
  children: React.ReactNode
}

export function ErrorTracker({ children }: Props) {
  return <ErrorBoundary>{children}</ErrorBoundary>
}
