import { Component, type ErrorInfo, type ReactNode } from 'react';

interface AppErrorBoundaryProps {
  children: ReactNode;
}

interface AppErrorBoundaryState {
  hasError: boolean;
}

export class AppErrorBoundary extends Component<
  AppErrorBoundaryProps,
  AppErrorBoundaryState
> {
  state: AppErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): AppErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('YFI application render error:', error, info.componentStack);
  }

  private handleReload = () => {
    window.location.assign('/#/');
    window.location.reload();
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex min-h-screen items-center justify-center bg-[#071224] px-6 py-12 text-white">
          <div className="w-full max-w-md rounded-2xl border border-[#DFB44A]/35 bg-[#0B1B34] p-7 text-center shadow-2xl">
            <p className="font-mono text-xs font-bold tracking-[0.14em] text-[#DFB44A] uppercase">
              Yari Future Initiative
            </p>
            <h1 className="mt-3 font-display text-2xl font-extrabold tracking-tight text-white">
              Something went wrong
            </h1>
            <p className="mt-2.5 text-sm leading-relaxed text-slate-300">
              We ran into an unexpected error while rendering the YFI portal. Reload the page to
              continue.
            </p>
            <button
              type="button"
              onClick={this.handleReload}
              className="mt-6 inline-flex min-h-[44px] items-center justify-center rounded-full bg-gradient-to-b from-[#E5BC56] to-[#C89524] px-6 py-2.5 font-display text-sm font-bold text-[#071224] transition-all hover:brightness-105"
            >
              Reload YFI Portal
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
