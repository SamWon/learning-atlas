import { Component, type ErrorInfo, type ReactNode } from 'react';

type Props = {
  children: ReactNode;
};

type State = {
  error: Error | null;
};

export class ErrorBoundary extends Component<Props, State> {
  state: State = { error: null };

  static getDerivedStateFromError(error: Error): State {
    return { error };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('[MacroPulse ErrorBoundary]', error, info.componentStack);
  }

  handleClearLocalOverrides = () => {
    try {
      localStorage.removeItem('macropulse:daily-overrides:v1');
      localStorage.removeItem('macropulse:weekly-overrides:v1');
      localStorage.removeItem('macropulse:concepts-override:v1');
    } catch {
      // ignore
    }
    window.location.reload();
  };

  render() {
    if (!this.state.error) return this.props.children;
    return (
      <div className="mx-auto my-12 max-w-lg rounded-2xl border border-rose-200 bg-white p-6 text-sm shadow-md">
        <h1 className="text-lg font-bold text-rose-700">页面渲染发生异常</h1>
        <p className="mt-2 leading-relaxed text-slate-600">
          可能是本地导入了格式不完整的 JSON 数据，或浏览器缓存状态冲突。你可以先尝试刷新页面，或清理本地导入缓存（不会清除你的模拟盘账本）。
        </p>
        <pre className="mt-3 max-h-32 overflow-auto rounded-xl bg-slate-50 p-3 font-mono text-xs text-rose-700">
          {this.state.error.message}
        </pre>
        <div className="mt-5 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="tech-btn-primary rounded-xl px-4 py-2 text-xs font-semibold"
          >
            刷新页面
          </button>
          <button
            type="button"
            onClick={this.handleClearLocalOverrides}
            className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-2 text-xs font-semibold text-rose-700 hover:bg-rose-100"
          >
            清理本地简报/词典缓存并重载
          </button>
        </div>
      </div>
    );
  }
}
