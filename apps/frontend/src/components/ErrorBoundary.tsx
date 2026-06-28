import { Component, type ErrorInfo, type ReactNode } from "react";

interface Props {
  children: ReactNode;
  fallback?: ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
}

export class ErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error("[ErrorBoundary]", error, info.componentStack);
  }

  render() {
    if (this.state.hasError && this.state.error) {
      if (this.props.fallback) return this.props.fallback;
      return (
        <div className="p-4 bg-red-50 text-red-800 rounded-lg">
          <h3 className="font-bold mb-2">Rendering Error</h3>
          <pre className="text-xs overflow-auto whitespace-pre-wrap bg-red-100 p-2 rounded">
            {this.state.error.message}
          </pre>
          {this.state.error.stack && (
            <details className="mt-2 text-xs text-red-600">
              <summary>Stack Trace</summary>
              <pre className="overflow-auto whitespace-pre-wrap mt-1">
                {this.state.error.stack.substring(0, 1000)}
              </pre>
            </details>
          )}
        </div>
      );
    }
    return this.props.children;
  }
}