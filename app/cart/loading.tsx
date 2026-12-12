import { BagLoading } from '@/components/loading-state';

export default function Loading() {
  return (
    <div className="shell page-space">
      <h1 className="detail-title mb-5">Your bag</h1>
      <BagLoading />
    </div>
  );
}
