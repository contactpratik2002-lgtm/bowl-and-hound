'use client';
import {createContext,useContext,useSyncExternalStore, type ReactNode} from 'react';
import {products} from '@/lib/catalog';
import {emptyCart,restoreCart,setQuantity} from '@/lib/cart';
import type {Cart,Product} from '@/lib/types';
const KEY='form-cart-v1';
let state:Cart=emptyCart;
let loaded=false;
const listeners=new Set<()=>void>();
function subscribe(fn:()=>void){
  listeners.add(fn);
  if(!loaded){loaded=true;try{state=restoreCart(localStorage.getItem(KEY),products);}catch{state=emptyCart;}}
  function onStorage(e:StorageEvent){if(e.key===KEY||e.key===null){state=restoreCart(e.newValue,products);listeners.forEach(l=>l());}}
  window.addEventListener('storage',onStorage);
  return ()=>{listeners.delete(fn);window.removeEventListener('storage',onStorage);};
}
function publish(next:Cart){state=next;try{localStorage.setItem(KEY,JSON.stringify(state));}catch{}listeners.forEach(fn=>fn());}
const snapshot=()=>state;
const serverSnapshot=()=>emptyCart;
const readySnapshot=()=>true;
const serverReady=()=>false;
const Context=createContext<{cart:Cart;ready:boolean;add:(p:Product,n?:number)=>void;quantity:(p:Product,n:number)=>void;member:(v:boolean)=>void;clear:()=>void}|null>(null);
export function CartProvider({children}:{children:ReactNode}){
  const cart=useSyncExternalStore(subscribe,snapshot,serverSnapshot);
  const ready=useSyncExternalStore(subscribe,readySnapshot,serverReady);
  return <Context.Provider value={{cart,ready,add:(p,n=1)=>publish(setQuantity(state,p,(state.items.find(i=>i.sku===p.sku)?.quantity??0)+n)),quantity:(p,n)=>publish(setQuantity(state,p,n)),member:v=>publish({...state,isMember:v}),clear:()=>publish(emptyCart)}}>{children}</Context.Provider>;
}
export function useCart(){const context=useContext(Context);if(!context)throw new Error('CartProvider missing');return context;}
