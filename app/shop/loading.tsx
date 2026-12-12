import { LoadingStatus } from '@/components/loading-state';

export default function Loading() {
  return (
    <div className="shell shell-wide page-space">
      <h1 className="detail-title mb-4">Shop dog food</h1>
      <LoadingStatus>Loading products…</LoadingStatus>
      <div className="product-grid mt-5" aria-hidden="true">
        {Array.from({ length: 6 }, (_, index) => (
          <div className="panel product-card gap-3" key={index}>
            <div className="loading-block aspect-[4/3]" />
            <div className="loading-block h-5 w-3/4" />
            <div className="loading-block h-4 w-1/2" />
            <div className="loading-block h-11" />
          </div>
        ))}
      </div>
    </div>
  );
}
