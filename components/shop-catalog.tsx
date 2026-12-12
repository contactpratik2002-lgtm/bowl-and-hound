'use client';

import { useRef, useState } from 'react';
import { money } from '@/lib/pricing';
import type { Product } from '@/lib/types';
import { ProductGrid } from './product-ui';

const productsPerPage = 6;

const sortOptions = [
  { value: 'featured', label: 'Featured' },
  { value: 'price-low', label: 'Price: low to high' },
  { value: 'price-high', label: 'Price: high to low' },
  { value: 'name', label: 'Name: A to Z' },
];

export default function ShopCatalog({ products, initialCategory }: { products: Product[]; initialCategory: string }) {
  const [category, setCategory] = useState(initialCategory);
  const [search, setSearch] = useState('');
  const [inStock, setInStock] = useState(false);
  const [sort, setSort] = useState('featured');
  const [minimum, setMinimum] = useState('');
  const [maximum, setMaximum] = useState('');
  const [priceType, setPriceType] = useState<'regularPrice' | 'memberPrice'>('regularPrice');
  const [page, setPage] = useState(1);
  const resultsStatus = useRef<HTMLParagraphElement>(null);
  const categories = ['All', ...new Set(products.map(product => product.category))];
  const query = search.trim().toLowerCase();
  const min = minimum === '' ? 0 : Math.round(Number(minimum) * 100);
  const max = maximum === '' ? Infinity : Math.round(Number(maximum) * 100);
  const invalidRange = !Number.isSafeInteger(min) || min < 0 ||
    (maximum !== '' && !Number.isSafeInteger(max)) || max < min;
  const catalogPrices = products.map(product => product[priceType]);
  const visible = products.filter(product =>
    (category === 'All' || product.category === category) &&
    (!inStock || product.stock > 0) &&
    product[priceType] >= min && product[priceType] <= max &&
    (!query || `${product.name} ${product.description} ${product.category} ${product.sku}`.toLowerCase().includes(query)),
  );

  if (sort === 'price-low') visible.sort((a, b) => a[priceType] - b[priceType]);
  if (sort === 'price-high') visible.sort((a, b) => b[priceType] - a[priceType]);
  if (sort === 'name') visible.sort((a, b) => a.name.localeCompare(b.name));

  const pageCount = Math.ceil(visible.length / productsPerPage);
  const firstIndex = (page - 1) * productsPerPage;
  const pageProducts = visible.slice(firstIndex, firstIndex + productsPerPage);
  const resultCount = pageCount > 1
    ? `Showing ${firstIndex + 1}–${firstIndex + pageProducts.length} of ${visible.length} products`
    : `${visible.length} ${visible.length === 1 ? 'product' : 'products'}`;

  const hasChanges = category !== 'All' || search !== '' || inStock || sort !== 'featured' ||
    minimum !== '' || maximum !== '' || priceType !== 'regularPrice';

  function clearFilters() {
    setPage(1);
    setCategory('All');
    setSearch('');
    setInStock(false);
    setSort('featured');
    setMinimum('');
    setMaximum('');
    setPriceType('regularPrice');
  }

  function goToPage(nextPage: number) {
    setPage(nextPage);
    resultsStatus.current?.focus();
  }

  return (
    <>
      <div className="panel catalog-filters" onChangeCapture={() => setPage(1)}>
        <div className="flex flex-wrap gap-2" role="group" aria-label="Food category">
          {categories.map(option => (
            <button key={option} type="button" aria-pressed={category === option} onClick={() => { setCategory(option); setPage(1); }} className={category === option ? 'filter active' : 'filter'}>{option}</button>
          ))}
        </div>
        <div className="catalog-fields">
          <label className="catalog-field">
            Search products
            <input type="search" placeholder="Try salmon or pumpkin" value={search} onChange={event => setSearch(event.target.value)} />
          </label>
          <label className="catalog-field">
            Sort by
            <select value={sort} onChange={event => setSort(event.target.value)}>
              {sortOptions.map(option => <option key={option.value} value={option.value}>{option.label}</option>)}
            </select>
          </label>
          <label className="catalog-availability">
            <input type="checkbox" checked={inStock} onChange={event => setInStock(event.target.checked)} />
            In stock only
          </label>
        </div>
        <fieldset className="catalog-price">
          <legend className="text-sm font-semibold">Price range (AED)</legend>
          <div className="catalog-price-fields">
            <label className="catalog-field">
              Minimum price
              <input type="number" min="0" step="0.01" inputMode="decimal" value={minimum} placeholder="No minimum" onChange={event => setMinimum(event.target.value)} aria-invalid={invalidRange} aria-describedby="price-range-hint" />
            </label>
            <label className="catalog-field">
              Maximum price
              <input type="number" min="0" step="0.01" inputMode="decimal" value={maximum} placeholder="No maximum" onChange={event => setMaximum(event.target.value)} aria-invalid={invalidRange} aria-describedby="price-range-hint" />
            </label>
            <label className="catalog-field catalog-price-type">
              Price basis
              <select value={priceType} onChange={event => setPriceType(event.target.value === 'memberPrice' ? 'memberPrice' : 'regularPrice')}>
                <option value="regularPrice">Regular price</option>
                <option value="memberPrice">Member price</option>
              </select>
            </label>
          </div>
          <p id="price-range-hint" className={invalidRange ? 'error mt-2' : 'muted mt-2 text-xs'} aria-live="polite">
            {invalidRange
              ? 'Enter non-negative prices with the maximum at or above the minimum.'
              : `Catalog range: ${money(Math.min(...catalogPrices))} to ${money(Math.max(...catalogPrices))}. Price sorting uses the same basis.`}
          </p>
        </fieldset>
      </div>
      <div className="my-3 flex min-h-11 items-center justify-between gap-3">
        <p ref={resultsStatus} tabIndex={-1} role="status" className="muted scroll-mt-5 text-sm">{invalidRange ? 'Check the price range' : resultCount}</p>
        {hasChanges && <button type="button" className="back-link min-h-11" onClick={clearFilters}>Reset filters</button>}
      </div>
      {!invalidRange && (visible.length > 0 ? <ProductGrid products={pageProducts} /> : (
        <div className="empty">
          <h2>No products match</h2>
          <p className="muted mt-2">Try a different search or reset your filters.</p>
        </div>
      ))}
      {!invalidRange && pageCount > 1 && (
        <nav aria-label="Product pagination" className="mt-6 flex flex-wrap items-center justify-center gap-2">
          <button type="button" className="filter" disabled={page === 1} onClick={() => goToPage(page - 1)}>Previous</button>
          {Array.from({ length: pageCount }, (_, index) => {
            const pageNumber = index + 1;
            return (
              <button key={pageNumber} type="button" className={page === pageNumber ? 'filter active' : 'filter'} aria-label={`Page ${pageNumber}`} aria-current={page === pageNumber ? 'page' : undefined} onClick={() => goToPage(pageNumber)}>
                {pageNumber}
              </button>
            );
          })}
          <button type="button" className="filter" disabled={page === pageCount} onClick={() => goToPage(page + 1)}>Next</button>
        </nav>
      )}
    </>
  );
}
