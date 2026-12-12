import Image from 'next/image';
import Link from 'next/link';

export default function StoreLogo() {
  return (
    <Link href="/" className="store-logo" aria-label="Bowl & Hound home">
      <Image src="/brand/bowl-and-hound.webp" alt="" width={700} height={97} sizes="(max-width: 767px) 145px, 184px" />
    </Link>
  );
}
