import React, { Component, ErrorInfo, ReactNode } from 'react';
import { AlertTriangle, RotateCcw } from 'lucide-react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false,
    message: '',
  };

  public static getDerivedStateFromError(error: Error): State {
    return {
      hasError: true,
      message: error.message || 'حدث خطأ غير متوقع في التطبيق.',
    };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('ErrorBoundary caught error:', error, errorInfo);
  }

  private handleReset = () => {
    this.setState({ hasError: false, message: '' });
    window.location.reload();
  };

  public render() {
    if (this.state.hasError) {
      let friendlyText = 'حدث خطأ أثناء الاتصال بالبيانات. يرجى إعادة المحاولة.';
      try {
        const parsed = JSON.parse(this.state.message);
        if (parsed?.error) {
          friendlyText = `تعذر إتمام العملية (${parsed.operationType || 'read'}): تأكد من صلاحيات الحساب أو الاتصال.`;
        }
      } catch {
        if (this.state.message) {
          friendlyText = this.state.message;
        }
      }

      return (
        <div
          dir="rtl"
          className="min-h-screen bg-[#F6F6F4] flex items-center justify-center p-6 text-[#141413]"
        >
          <div className="max-w-md w-full bg-white border border-[#E5E4DF] rounded-2xl p-8 text-center">
            <div className="w-12 h-12 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center mx-auto mb-4">
              <AlertTriangle className="w-6 h-6" />
            </div>
            <h2 className="text-xl font-bold font-display mb-2">عذراً، واجهنا مشكلة مؤقتة</h2>
            <p className="text-sm text-[#575652] mb-6 leading-relaxed">{friendlyText}</p>
            <button
              type="button"
              onClick={this.handleReset}
              className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-[#141413] text-white text-sm font-medium hover:bg-[#2a2a28] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              <span>إعادة تحميل الصفحة</span>
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
