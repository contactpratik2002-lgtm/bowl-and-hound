import {test} from 'node:test';
import assert from 'node:assert/strict';
import {quoteCart,CartError,money} from '../lib/pricing.ts';
import {emptyCart,setQuantity,restoreCart} from '../lib/cart.ts';
import type {Product,Cart} from '../lib/types.ts';
const catalog:Product[]=[{sku:'A',slug:'a',name:'A',category:'Test',description:'',image:'',regularPrice:29900,memberPrice:24900,stock:3},{sku:'B',slug:'b',name:'B',category:'Test',description:'',image:'',regularPrice:14900,memberPrice:11900,stock:2},{sku:'C',slug:'c',name:'C',category:'Test',description:'',image:'',regularPrice:100,memberPrice:90,stock:0}];
const cart:Cart={isMember:false,items:[{sku:'A',quantity:2},{sku:'B',quantity:1}]};
test('regular prices are calculated in integer minor units',()=>{const q=quoteCart(cart,catalog);assert.equal(q.total,74700);assert.equal(q.savings,0);});
test('member choice applies every member price',()=>{const q=quoteCart({...cart,isMember:true},catalog);assert.equal(q.total,61700);assert.equal(q.savings,13000);});
test('currency formatter converts minor units',()=>{assert.match(money(24900),/249\.00/);});
for(const [label,items] of [['unknown SKU',[{sku:'X',quantity:1}]],['out of stock',[{sku:'C',quantity:1}]],['over stock',[{sku:'A',quantity:4}]],['fractional quantity',[{sku:'A',quantity:1.5}]],['zero quantity',[{sku:'A',quantity:0}]],['negative quantity',[{sku:'A',quantity:-1}]],['duplicate SKU',[{sku:'A',quantity:1},{sku:'A',quantity:1}]],['empty cart',[]]] as const){test(`reject ${label}`,()=>assert.throws(()=>quoteCart({isMember:false,items:[...items]},catalog),CartError));}
test('client quantity guard and removal',()=>{let c=setQuantity(emptyCart,catalog[0],3);assert.equal(setQuantity(c,catalog[0],4),c);assert.equal(setQuantity(c,catalog[2],1),c);c=setQuantity(c,catalog[0],0);assert.equal(c.items.length,0);});
test('persisted cart sanitizes stale and malformed entries',()=>{const c=restoreCart(JSON.stringify({isMember:true,items:[{sku:'A',quantity:99},{sku:'C',quantity:1},{sku:'X',quantity:1},null]}),catalog);assert.deepEqual(c,{isMember:true,items:[{sku:'A',quantity:3}]});assert.equal(restoreCart('bad',catalog),emptyCart);});
