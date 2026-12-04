import React from 'react';

interface ErrorBoundaryProps {
  children: React.ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<
  ErrorBoundaryProps,
  ErrorBoundaryState
> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      message: error?.message || 'Unexpected error occurred',
    };
  }

  componentDidCatch(error: Error) {
    console.error('App ErrorBoundary caught:', error);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-dvh flex items-center justify-center bg-[#F8F6F0] p-6 text-center text-[#1A2420]">
          <div className="max-w-md w-full rounded-2xl bg-white border border-[#E5DEC9] p-6 shadow-sm">
            <h1 className="text-lg font-bold text-[#14533C]">
              مشکلی در بارگذاری برنامه رخ داد
            </h1>
            <p className="mt-2 text-xs text-[#5C6860] leading-relaxed">
              لطفاً صفحه را مجدداً بارگذاری کنید. اگر مشکل ادامه داشت، اتصال اینترنت یا ورود به حساب را بررسی نمایید.
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="mt-5 min-h-[44px] px-5 py-2.5 rounded-xl bg-[#14533C] text-white text-sm font-semibold cursor-pointer"
            >
              بارگذاری مجدد
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
