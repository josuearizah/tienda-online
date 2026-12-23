package com.tiendaonline.catalog;

import java.util.List;

/**
 * What a product card shows. {@code imagePath} and {@code colorSlug} belong to the shown color,
 * {@code colors} are all the product has, and {@code isNew} marks the newest products of the store.
 */
record ProductSummary(String slug, String name, long priceCents, String imagePath, String colorSlug, boolean soldOut,
		boolean isNew, List<Swatch> colors) {

	/** One color of the card, with its photo and whether it is sold out in the filtered sizes. */
	record Swatch(String slug, String name, String imagePath, boolean soldOut) {
	}

}
