import { Component, ReactNode } from 'react';
import { Result, Button } from 'antd';

interface Props {
  children: ReactNode;
  fallback?: ReactNode;
}

interface State {
  hasError: boolean;
  error?: Error;
}

export default class ErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  handleReload = () => {
    this.setState({ hasError: false, error: undefined });
    window.location.reload();
  };

  render() {
    if (this.state.hasError) {
      if (this.props.fallback) return this.props.fallback;
      return (
        <Result
          status="error"
          title={window.__USE_EN__ ? 'Something went wrong' : '页面出错'}
          subTitle={this.state.error?.message}
          extra={<Button type="primary" onClick={this.handleReload}>{window.__USE_EN__ ? 'Reload' : '重新加载'}</Button>}
        />
      );
    }
    return this.props.children;
  }
}
