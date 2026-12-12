import CartView from '@/components/cart-view';
export default async function CartPage({searchParams}:{searchParams:Promise<{cancelled?:string}>}){return <CartView cancelled={(await searchParams).cancelled==='1'}/>;}
