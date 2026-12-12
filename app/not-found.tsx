import Link from 'next/link';
export default function NotFound(){return <div className="shell page-space"><p className="eyebrow">404</p><h1 className="detail-title">Not quite what you were looking for.</h1><Link href="/shop" className="primary inline-flex mt-6">Back to collection</Link></div>}
