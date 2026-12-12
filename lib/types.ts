export type Product = {sku:string; slug:string; name:string; category:string; description:string; image:string; regularPrice:number; memberPrice:number; stock:number};
export type CartItem = {sku:string; quantity:number};
export type Cart = {items:CartItem[]; isMember:boolean};
