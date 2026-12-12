export function LoadingStatus({ children }: { children: React.ReactNode }) {
  return (
    <p role="status" className="loading-status">
      <span className="loading-spinner" aria-hidden="true" />
      {children}
    </p>
  );
}

export function BagLoading() {
  return (
    <div>
      <LoadingStatus>Loading your bag…</LoadingStatus>
      <div aria-hidden="true" className="mt-4 grid gap-3 lg:grid-cols-[1.6fr_1fr]">
        <div className="panel grid gap-3 p-4">
          <div className="loading-block h-6 w-2/3" />
          <div className="loading-block h-4 w-1/3" />
          <div className="loading-block h-11 w-32" />
        </div>
        <div className="panel grid gap-3 p-4">
          <div className="loading-block h-6 w-1/2" />
          <div className="loading-block h-4 w-3/4" />
          <div className="loading-block h-11" />
        </div>
      </div>
    </div>
  );
}
