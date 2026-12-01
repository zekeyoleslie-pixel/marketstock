# Lab 8 bugs

## Bug 1: low-stock list misses products exactly at their alert level
- **Cause:** `isLow` in `src/services/productService.js` used `<` instead of `<=`, so a product with quantity equal to `minQuantity` was not counted as low.
- **Fix:** changed the comparison to `product.quantity <= product.minQuantity`.

## Bug 2: a credit sale does not increase the customer's balance
- **Cause:** in `addToBalance` (`src/repositories/customerRepository.js`) the values passed to `.run()` were in the wrong order (`id, amount`), so they went into the `?` placeholders the wrong way round and no row was updated.
- **Fix:** pass them in the order of the placeholders: `.run(amount, id)`.

## Bug 3: daily profit counts selling price instead of selling minus buying price
- **Cause:** `profitForDate` in `src/repositories/reportRepository.js` summed `unit_price * quantity`, which is revenue, and never subtracted `unit_cost`.
- **Fix:** sum `(unit_price - unit_cost) * quantity`.
