package com.tiendaonline.catalog;

import java.util.List;

/** The product page. It says whether a size is available, never how many units there are. */
record ProductDetailResponse(String slug, String name, String description, long priceCents, CategoryRef category,
		String section, List<ColorDetail> colors) {

	record CategoryRef(String slug, String name) {
	}

	record ColorDetail(String slug, String name, String imagePath, List<SizeAvailability> sizes) {
	}

	record SizeAvailability(String size, boolean available) {
	}

}
