package com.tiendaonline.catalog;

import java.math.BigInteger;
import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.tiendaonline.shared.api.ApiError;

/**
 * GET /api/products and GET /api/products/{slug} (contracts/catalog-api.md). Reads the parameters; the rules live in
 * {@link CatalogService}.
 */
@RestController
@RequestMapping("/api/products")
class CatalogController {

	static final ApiError PRODUCT_NOT_FOUND = new ApiError("PRODUCT_NOT_FOUND", "No encontramos ese producto.");

	static final ApiError INVALID_PRICE_RANGE = new ApiError("INVALID_PRICE_RANGE", "Revisa el rango de precios.");

	private static final int DEFAULT_LIMIT = 12;

	private static final int MAX_SEARCH_LENGTH = 100;

	private static final int MAX_LIMIT = 240;

	private static final int MAX_SLUGS = 24;

	private final CatalogService catalog;

	CatalogController(CatalogService catalog) {
		this.catalog = catalog;
	}

	@GetMapping
	ResponseEntity<?> list(@RequestParam(required = false) String section, @RequestParam(required = false) String q,
			@RequestParam(required = false) List<String> category, @RequestParam(required = false) List<String> size,
			@RequestParam(required = false) List<String> color, @RequestParam(required = false) String minPriceCents,
			@RequestParam(required = false) String maxPriceCents, @RequestParam(required = false) String sort,
			@RequestParam(required = false) String limit, @RequestParam(required = false) List<String> slug) {
		Long minimum;
		Long maximum;
		try {
			minimum = parsePrice(minPriceCents);
			maximum = parsePrice(maxPriceCents);
		}
		catch (IllegalArgumentException invalid) {
			return ResponseEntity.badRequest().body(INVALID_PRICE_RANGE);
		}
		if (minimum != null && maximum != null && minimum > maximum) {
			return ResponseEntity.badRequest().body(INVALID_PRICE_RANGE);
		}
		return ResponseEntity.ok(catalog.list(new CatalogService.ListingQuery(parseSection(section), parseSearch(q), values(category),
				values(size), values(color), minimum, maximum, sort, parseLimit(limit),
				values(slug).stream().limit(MAX_SLUGS).toList())));
	}

	/** The database rejects the NUL character, so it never reaches a query. */
	private static String withoutNul(String value) {
		return value.replace("\u0000", "");
	}

	/** The first 100 characters of the trimmed text. */
	private static String parseSearch(String value) {
		if (value == null) {
			return "";
		}
		return withoutNul(value).strip().codePoints().limit(MAX_SEARCH_LENGTH)
				.collect(StringBuilder::new, StringBuilder::appendCodePoint, StringBuilder::append).toString();
	}

	private static List<String> values(List<String> parameter) {
		return parameter == null ? List.of() : parameter.stream().map(CatalogController::withoutNul).toList();
	}

	/** Empty means no limit; anything but a whole number of 0 or more is rejected. */
	private static Long parsePrice(String value) {
		if (value == null || value.isEmpty()) {
			return null;
		}
		if (!value.matches("\\d+")) {
			throw new IllegalArgumentException("price");
		}
		return new BigInteger(value).min(BigInteger.valueOf(Long.MAX_VALUE)).longValue();
	}

	@GetMapping("/{slug}")
	ResponseEntity<?> detail(@PathVariable String slug) {
		return catalog.detail(slug).<ResponseEntity<?>>map(ResponseEntity::ok)
				.orElseGet(() -> ResponseEntity.status(HttpStatus.NOT_FOUND).body(PRODUCT_NOT_FOUND));
	}

	/** An unknown section is ignored, so the whole store is listed. */
	private static Section parseSection(String value) {
		if ("men".equals(value)) {
			return Section.MEN;
		}
		return "women".equals(value) ? Section.WOMEN : null;
	}

	/** Out of range is clamped to 1 to 240; anything that is not a whole number gives 12. */
	private static int parseLimit(String value) {
		if (value == null || !value.matches("-?\\d+")) {
			return DEFAULT_LIMIT;
		}
		return new BigInteger(value).max(BigInteger.ONE).min(BigInteger.valueOf(MAX_LIMIT)).intValue();
	}

}
