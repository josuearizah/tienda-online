package com.tiendaonline.catalog;

import java.util.List;
import java.util.Locale;
import java.util.Optional;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/** Rules of the public catalog: what is listed, in which order, and what each card shows. */
@Service
@Transactional(readOnly = true)
class CatalogService {

	/** The id breaks ties, so the order never changes between two requests. */
	private static final Sort NEWEST = Sort.by(Sort.Direction.DESC, "createdAt", "id");

	private final ProductRepository products;

	CatalogService(ProductRepository products) {
		this.products = products;
	}

	ProductListResponse list(Section section, int limit) {
		Page<Product> page = products.findAll(ProductSpecifications.inSection(section),
				PageRequest.of(0, limit, NEWEST));
		List<ProductSummary> items = page.getContent().stream().map(CatalogService::summarize).toList();
		return new ProductListResponse(page.getTotalElements(), items);
	}

	/** Empty when no product has exactly that address. */
	Optional<ProductDetailResponse> detail(String slug) {
		return products.findBySlug(slug).map(CatalogService::describe);
	}

	private static ProductDetailResponse describe(Product product) {
		return new ProductDetailResponse(product.getSlug(), product.getName(), product.getDescription(),
				product.getPriceCents(),
				new ProductDetailResponse.CategoryRef(product.getCategory().getSlug(), product.getCategory().getName()),
				product.getSection().name().toLowerCase(Locale.ROOT),
				product.getColors().stream().map(CatalogService::describe).toList());
	}

	private static ProductDetailResponse.ColorDetail describe(ProductColor color) {
		return new ProductDetailResponse.ColorDetail(color.getColor().getSlug(), color.getColor().getName(),
				color.getImagePath(),
				color.getVariants().stream()
						.map(variant -> new ProductDetailResponse.SizeAvailability(variant.getSize(), variant.isAvailable()))
						.toList());
	}

	/** Shows the first color with stock or, if the product is sold out, the first color. */
	private static ProductSummary summarize(Product product) {
		Optional<ProductColor> available = product.getColors().stream().filter(CatalogService::hasStock).findFirst();
		Optional<ProductColor> shown = available.or(() -> product.getColors().stream().findFirst());
		return new ProductSummary(product.getSlug(), product.getName(), product.getPriceCents(),
				shown.map(ProductColor::getImagePath).orElse(null),
				shown.map(color -> color.getColor().getSlug()).orElse(null), available.isEmpty());
	}

	private static boolean hasStock(ProductColor color) {
		return color.getVariants().stream().anyMatch(Variant::isAvailable);
	}

}
