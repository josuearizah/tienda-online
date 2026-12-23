package com.tiendaonline.catalog;

import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Optional;
import java.util.Set;
import java.util.function.Function;
import java.util.stream.Collectors;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/** Rules of the public catalog: what is listed, in which order, and what each card shows. */
@Service
@Transactional(readOnly = true)
class CatalogService {

	/** The id breaks ties, so the order never changes between two requests. */
	private static final Sort NEWEST = Sort.by(Sort.Direction.DESC, "createdAt", "id");

	/** Closed list of orders: the received text is never used to build the query. */
	private static final Map<String, Sort> ORDERS = Map.of("price_asc", Sort.by("priceCents").and(NEWEST),
			"price_desc", Sort.by(Sort.Direction.DESC, "priceCents").and(NEWEST));

	private final ProductRepository products;

	CatalogService(ProductRepository products) {
		this.products = products;
	}

	/** What a listing is asked for. Empty lists and {@code null} mean no restriction. */
	record ListingQuery(Section section, String search, List<String> categories, List<String> sizes, List<String> colors,
			Long minimumPriceCents, Long maximumPriceCents, String sort, int limit, List<String> slugs) {
	}

	ProductListResponse list(ListingQuery query) {
		List<String> categories = known(query.categories(), products::knownCategories);
		List<String> sizes = known(query.sizes(), products::knownSizes);
		List<String> colors = known(query.colors(), products::knownColors);

		// The section and the search decide which options exist; the filters only narrow the list.
		Specification<Product> found = ProductSpecifications.inSection(query.section())
				.and(ProductSpecifications.nameContains(query.search()));
		Specification<Product> matching = found.and(ProductSpecifications.inCategories(categories))
				.and(ProductSpecifications.priceBetween(query.minimumPriceCents(), query.maximumPriceCents()))
				.and(ProductSpecifications.offering(colors, sizes))
				.and(ProductSpecifications.withSlugs(query.slugs()));
		Sort order = query.sort() == null ? NEWEST : ORDERS.getOrDefault(query.sort(), NEWEST);
		Page<Product> page = products.findAll(matching, PageRequest.of(0, query.limit(), order));

		Set<Long> newest = products.findTop8ByOrderByCreatedAtDescIdDesc().stream().map(Product::getId)
				.collect(Collectors.toSet());
		List<ProductSummary> items = page.getContent().stream()
				.map(product -> summarize(product, colors, sizes, newest.contains(product.getId()))).toList();
		return new ProductListResponse(page.getTotalElements(), items, options(found));
	}

	/** The values that exist in the catalog; unknown ones are ignored (contracts/catalog-api.md). */
	private static List<String> known(List<String> values, Function<List<String>, List<String>> search) {
		return values.isEmpty() ? values : search.apply(values);
	}

	private ProductListResponse.FilterOptions options(Specification<Product> found) {
		List<Long> ids = products.findAll(found).stream().map(Product::getId).toList();
		if (ids.isEmpty()) {
			return new ProductListResponse.FilterOptions(List.of(), List.of(), List.of());
		}
		return new ProductListResponse.FilterOptions(
				products.categoriesOf(ids).stream()
						.map(category -> new ProductListResponse.Option(category.getSlug(), category.getName()))
						.toList(),
				products.sizesOf(ids).stream().sorted(SizeOption.ORDER).map(SizeOption::size).distinct().toList(),
				products.colorsOf(ids).stream()
						.map(color -> new ProductListResponse.Option(color.getSlug(), color.getName()))
						.toList());
	}

	/**
	 * The card shows a color that matches the color and size filters, one with stock if any; it is
	 * sold out when none of the filtered combinations has stock (RF-008). Without filters that is the
	 * first color with stock.
	 */
	private static ProductSummary summarize(Product product, List<String> colors, List<String> sizes, boolean isNew) {
		List<ProductColor> matching = product.getColors().stream()
				.filter(color -> colors.isEmpty() || colors.contains(color.getColor().getSlug()))
				.filter(color -> sizes.isEmpty() || color.getVariants().stream().anyMatch(v -> sizes.contains(v.getSize())))
				.toList();
		Optional<ProductColor> available = matching.stream().filter(color -> hasStock(color, sizes)).findFirst();
		Optional<ProductColor> shown = available.or(() -> matching.stream().findFirst());
		return new ProductSummary(product.getSlug(), product.getName(), product.getPriceCents(),
				shown.map(ProductColor::getImagePath).orElse(null),
				shown.map(color -> color.getColor().getSlug()).orElse(null), available.isEmpty(), isNew,
				product.getColors().stream().map(color -> swatch(color, sizes)).toList());
	}

	private static ProductSummary.Swatch swatch(ProductColor color, List<String> sizes) {
		return new ProductSummary.Swatch(color.getColor().getSlug(), color.getColor().getName(), color.getImagePath(),
				!hasStock(color, sizes));
	}

	private static boolean hasStock(ProductColor color, List<String> sizes) {
		return color.getVariants().stream()
				.anyMatch(variant -> variant.isAvailable() && (sizes.isEmpty() || sizes.contains(variant.getSize())));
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

}
