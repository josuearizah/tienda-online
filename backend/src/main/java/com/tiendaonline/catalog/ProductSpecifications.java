package com.tiendaonline.catalog;

import java.util.ArrayList;
import java.util.List;

import org.springframework.data.jpa.domain.Specification;

import jakarta.persistence.criteria.Expression;
import jakarta.persistence.criteria.Predicate;
import jakarta.persistence.criteria.Root;
import jakarta.persistence.criteria.Subquery;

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

	/**
	 * Names containing the text, ignoring accents and case (RF-011, research.md D6). Empty text means
	 * no search. It looks for the position of the text, so «%», «_» and «\\» are ordinary characters.
	 */
	static Specification<Product> nameContains(String text) {
		if (text.isEmpty()) {
			return Specification.unrestricted();
		}
		return (product, query, builder) -> {
			Expression<String> name = builder.function("unaccent", String.class, builder.lower(product.get("name")));
			Expression<String> wanted = builder.function("unaccent", String.class,
					builder.lower(builder.literal(text)));
			return builder.greaterThan(builder.locate(name, wanted), 0);
		};
	}

	/** An empty list of categories means no filter. */
	static Specification<Product> inCategories(List<String> slugs) {
		if (slugs.isEmpty()) {
			return Specification.unrestricted();
		}
		return (product, query, builder) -> product.get("category").get("slug").in(slugs);
	}

	/** Only the products with these addresses; an empty list means no filter. */
	static Specification<Product> withSlugs(List<String> slugs) {
		if (slugs.isEmpty()) {
			return Specification.unrestricted();
		}
		return (product, query, builder) -> product.get("slug").in(slugs);
	}

	/** Price limits in COP cents, both included; {@code null} means no limit. */
	static Specification<Product> priceBetween(Long minimum, Long maximum) {
		return (product, query, builder) -> {
			List<Predicate> limits = new ArrayList<>();
			if (minimum != null) {
				limits.add(builder.greaterThanOrEqualTo(product.get("priceCents"), minimum));
			}
			if (maximum != null) {
				limits.add(builder.lessThanOrEqualTo(product.get("priceCents"), maximum));
			}
			return builder.and(limits);
		};
	}

	/**
	 * Products offering at least one of the colors in one of the sizes, sold out or not. Both
	 * conditions must hold on the same variant (RF-007, RF-008).
	 */
	static Specification<Product> offering(List<String> colors, List<String> sizes) {
		if (colors.isEmpty() && sizes.isEmpty()) {
			return Specification.unrestricted();
		}
		return (product, query, builder) -> {
			Subquery<Integer> variants = query.subquery(Integer.class);
			Root<Variant> variant = variants.from(Variant.class);
			List<Predicate> conditions = new ArrayList<>();
			conditions.add(builder.equal(variant.get("productColor").get("product"), product));
			if (!colors.isEmpty()) {
				conditions.add(variant.get("productColor").get("color").get("slug").in(colors));
			}
			if (!sizes.isEmpty()) {
				conditions.add(variant.get("size").in(sizes));
			}
			variants.select(builder.literal(1)).where(conditions);
			return builder.exists(variants);
		};
	}

}
