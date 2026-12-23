package com.tiendaonline.catalog;

/** What a product card shows. {@code imagePath} and {@code colorSlug} belong to the shown color. */
record ProductSummary(String slug, String name, long priceCents, String imagePath, String colorSlug, boolean soldOut) {
}
