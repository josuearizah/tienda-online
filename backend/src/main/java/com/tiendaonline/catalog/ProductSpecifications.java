package com.tiendaonline.catalog;

import org.springframework.data.jpa.domain.Specification;

/**
 * Query conditions of the listings. Values always travel as parameters, never as SQL text
 * (research.md, D5).
 */
final class ProductSpecifications {

	private ProductSpecifications() {
	}

	/** Products of a store section, unisex included; {@code null} means the whole store. */
	static Specification<Product> inSection(Section section) {
		if (section == null) {
			return Specification.unrestricted();
		}
		return (product, query, builder) -> product.get("section").in(section, Section.UNISEX);
	}

}
