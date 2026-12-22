package com.tiendaonline.catalog;

import java.util.List;

/**
 * {@code total} counts every matching product, not only the returned {@code items}.
 * {@code filters} are the options of the section, whatever is applied.
 */
record ProductListResponse(long total, List<ProductSummary> items, FilterOptions filters) {

	record FilterOptions(List<Option> categories, List<String> sizes, List<Option> colors) {
	}

	record Option(String slug, String name) {
	}

}
