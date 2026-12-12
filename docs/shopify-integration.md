# Shopify integration plan

I’d build a Shopify app that syncs the central catalog into each merchant’s store. I’d start with one store and one warehouse location, and prove that a Shopify sale reaches the warehouse without the next sync restoring the sold stock.

## Ownership and catalog updates

I’d agree on field ownership with the merchant first. My default would be central ownership of base prices and warehouse stock, with photos, descriptions and SEO managed in Shopify. I’d use SKU for initial matching, flag ambiguous matches, then persist Shopify product, variant, inventory item and location IDs per shop. Offline credentials would be encrypted and limited to the scopes needed.

I’d pin a GraphQL Admin API version, use bulk operations for large initial reads, and use `productVariantsBulkUpdate` for targeted price changes. I’d use `productSet` only when the import owns the full lists it sends. Before writing a shared field, I’d compare the upstream value, the current Shopify value and the last synced value. If both sides changed it, I’d preserve the merchant’s edit and record the conflict for review.

## Stock without overselling

If Shopify sells two of 18 units, the warehouse’s previous count of 18 is stale. I’d reconcile Shopify order changes into the warehouse and publish a count only after the warehouse confirms those changes are included. If Shopify’s current stock differs from the expected state and the difference can’t be explained, I’d hold the stock write and investigate. For an approved absolute update, I’d use `inventorySetQuantities` with `changeFromQuantity` to catch concurrent changes and reuse the same idempotency key on retries of the same write.

## Delivery, recovery and rollout

I’d verify Shopify webhook signatures against the raw request body and persist each delivery before acknowledging it. A per-shop worker would deduplicate by webhook ID, use order or change IDs to prevent repeated warehouse adjustments, and re-read current state for out-of-order events. The worker would pace requests using GraphQL’s reported query budget, retry throttling and temporary failures with backoff, and park permanent errors for review. Scheduled reconciliation would catch missed events. I’d track queue age, unresolved conflicts and the last successful sync per shop.

I’d run the first sync in dry-run mode and review its proposed changes with the merchant. Before enabling the pilot, I’d test a sale during sync, a delayed or duplicate event, a cancellation, and a merchant price override. If the pilot drifts, I’d pause writes for that shop, reconcile the affected records and resume from the last verified state.

[Product updates](https://shopify.dev/docs/api/admin-graphql/latest/mutations/productVariantsBulkUpdate) · [Inventory](https://shopify.dev/docs/api/admin-graphql/latest/mutations/inventorySetQuantities) · [Webhooks](https://shopify.dev/docs/apps/build/webhooks/verify-deliveries) · [API limits](https://shopify.dev/docs/api/usage/limits)
