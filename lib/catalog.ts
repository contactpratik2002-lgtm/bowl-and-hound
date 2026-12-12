import data from '../data/products.json';
import type { Product } from './types';

type CatalogProduct = Product & {
  details: { recipe: string; format: string; packSize: string };
};

export const products: CatalogProduct[] = data;
export const findProduct = (slug: string) => products.find(product => product.slug === slug);
