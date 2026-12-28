import { Component, type ErrorInfo, type ReactNode } from 'react';
import { AlertTriangle, RotateCw } from 'lucide-react';

interface ErrorBoundaryProps {
  sectionName: string;
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
}

/**
 * Dark-editorial section-level React ErrorBoundary (#48).
 * Prevents a local PDF/audio/media issue from crashing the whole portfolio.
 */
export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error(`[ErrorBoundary:${this.props.sectionName}]`, error, info.componentStack);
  }

  handleReset = () => {
    this.setState({ hasError: false });
  };

  render() {
    if (this.state.hasError) {
      return (
        <div
          role="alert"
          className="mx-auto my-8 max-w-lg rounded-2xl border border-[#F59E0B]/35 bg-[#140A08] p-7 text-center text-[#FFF7ED] shadow-2xl"
        >
          <div className="mx-auto mb-3 inline-flex h-11 w-11 items-center justify-center rounded-full border border-[#F59E0B]/40 bg-[#F59E0B]/12 text-[#FBBF24]">
            <AlertTriangle className="h-5 w-5" aria-hidden="true" />
          </div>
          <h2 className="font-serif-accent text-xl font-bold">
            Mục này tạm gặp lỗi
          </h2>
          <p className="mt-1.5 text-xs leading-relaxed text-[#FFF7ED]/70">
            Không thể hiển thị phần <strong>{this.props.sectionName}</strong> lúc này. Các mục khác vẫn hoạt động bình thường.
          </p>
          <button
            type="button"
            onClick={this.handleReset}
            className="mt-5 inline-flex min-h-[38px] items-center gap-1.5 rounded-full border border-[#FDE68A]/50 bg-gradient-to-r from-[#991B1B] to-[#D97706] px-5 text-xs font-semibold text-[#FFF7ED] hover:brightness-110 cursor-pointer"
          >
            <RotateCw className="h-3.5 w-3.5" aria-hidden="true" />
            Nhấn để tải lại
          </button>
        </div>
      );
    }

    return this.props.children;
  }
}
