# Shopify integration plan

I’d start with one Shopify store, one warehouse location and a few products. The first thing I’d test is whether a sale in Shopify makes it back to the warehouse before the next stock update runs.

## What each system owns

My starting assumption is that the central catalog owns base prices and warehouse stock, while the merchant manages photos, descriptions and SEO in Shopify. I’d confirm that split before enabling writes. I’d use SKU to match products during setup and flag duplicate matches for review. After setup, I’d store the Shopify product and variant IDs against the external records and map each inventory item to its warehouse location. App credentials would stay on the server, with only the permissions needed for the sync.

## How I’d apply changes

I’d use Shopify’s GraphQL Admin API and pin the API version. A price change should update the affected variant only. For an import using `productSet`, I’d send the complete set of variants when updating that list, because omitting a variant can remove it. If both systems change a shared field after the last successful sync, I’d keep the Shopify value and flag the conflict for review.

## What happens when a sale comes in

Suppose the warehouse reports 18 units and Shopify sells two. If the next sync publishes 18 again, it can put the two sold units back on sale. I’d pause stock writes for that item until the warehouse confirms it has processed the order change. When the warehouse owns the count, I’d use `inventorySetQuantities` with the expected Shopify quantity. If that check fails, the job would read both systems again and reconcile the difference before retrying.

## How I’d test and release it

On a development store, I’d run a sale, cancellation and restock and compare the resulting quantities. I’d also replay a webhook and make a manual product edit to check that the sync applies each stock change once and preserves merchant-owned fields. In the integration, I’d verify the webhook signature against the raw request body, save each delivery before acknowledging it, and process it from a queue. The worker would skip duplicate delivery IDs, back off when Shopify throttles requests and report persistent failures. A scheduled comparison would catch missed changes. I’d run the first sync with writes disabled, review the proposed updates, then enable writes for the pilot products.

[Product updates](https://shopify.dev/docs/api/admin-graphql/latest/mutations/productSet) · [Inventory](https://shopify.dev/docs/api/admin-graphql/latest/mutations/inventorySetQuantities) · [Webhooks](https://shopify.dev/docs/apps/build/webhooks/verify-deliveries) · [API limits](https://shopify.dev/docs/api/usage/limits)
