import type {Cart, Product} from './types.ts';
export const emptyCart:Cart={items:[],isMember:false};
export function setQuantity(cart:Cart, product:Product, quantity:number):Cart {
  if(!Number.isSafeInteger(quantity)||quantity<0||quantity>product.stock) return cart;
  const exists=cart.items.some(i=>i.sku===product.sku);
  const items=quantity===0?cart.items.filter(i=>i.sku!==product.sku):exists?cart.items.map(i=>i.sku===product.sku?{...i,quantity}:i):[...cart.items,{sku:product.sku,quantity}];
  return {...cart,items};
}
export function restoreCart(raw:string|null, products:readonly Product[]):Cart {
  if(!raw)return emptyCart;
  try {
    const parsed=JSON.parse(raw);
    if(!parsed||!Array.isArray(parsed.items))return emptyCart;
    // A saved bag can outlive catalog changes, so restore only current SKUs and quantities.
    let cart:Cart={items:[],isMember:parsed.isMember===true};
    for(const item of parsed.items){
      if(!item||typeof item.sku!=='string'||!Number.isSafeInteger(item.quantity)||item.quantity<1)continue;
      const p=products.find(p=>p.sku===item.sku);
      if(p&&p.stock>0)cart=setQuantity(cart,p,Math.min(item.quantity,p.stock));
    }
    return cart;
  } catch {return emptyCart;}
}
