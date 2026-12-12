import { LoadingStatus } from '@/components/loading-state';

export default function Loading() {
  return (
    <div className="shell page-space">
      <div className="empty">
        <h1 className="detail-title mb-4">Checking your payment</h1>
        <LoadingStatus>Waiting for confirmation from Stripe…</LoadingStatus>
      </div>
    </div>
  );
}
