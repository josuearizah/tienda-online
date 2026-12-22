package com.tiendaonline.catalog;

import java.math.BigInteger;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

/**
 * GET /api/products (contracts/catalog-api.md). Reads the parameters; the rules live in
 * {@link CatalogService}.
 */
@RestController
@RequestMapping("/api/products")
class CatalogController {

	private static final int DEFAULT_LIMIT = 12;

	private static final int MAX_LIMIT = 240;

	private final CatalogService catalog;

	CatalogController(CatalogService catalog) {
		this.catalog = catalog;
	}

	@GetMapping
	ProductListResponse list(@RequestParam(required = false) String section,
			@RequestParam(required = false) String limit) {
		return catalog.list(parseSection(section), parseLimit(limit));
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
