package com.tiendaonline.catalog;

import java.util.List;

/** {@code total} counts every matching product, not only the returned {@code items}. */
record ProductListResponse(long total, List<ProductSummary> items) {
}
