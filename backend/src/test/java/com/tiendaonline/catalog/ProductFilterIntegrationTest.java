package com.tiendaonline.catalog;

import static org.assertj.core.api.Assertions.assertThat;

import java.time.Instant;
import java.util.Arrays;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.CsvSource;
import org.junit.jupiter.params.provider.ValueSource;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.HttpStatus;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.assertj.MockMvcTester;
import org.springframework.test.web.servlet.assertj.MvcTestResult;
import org.springframework.transaction.annotation.Transactional;

/**
 * GET /api/products with filters and order (contracts/catalog-api.md, RF-007 to RF-009).
 *
 * <pre>
 * newest first   category     price     colors and sizes (stock)
 * falda (women)  camisetas    90 000    azul XL(1)
 * gorra (unisex) accesorios   40 000    negro Única(1)
 * cargo (men)    pantalones  150 000    beige 30(2) 32(0) · negro 30(0) 32(1)
 * oversize (men) camisetas    60 000    negro M(0) · azul L(4)
 * basica (men)   camisetas    40 000    negro S(5) M(0) L(2) · beige S(0) M(3)
 * </pre>
 */
@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
@Transactional
class ProductFilterIntegrationTest {

	private static final Instant START = Instant.parse("2026-01-01T00:00:00Z");

	@Autowired
	private MockMvcTester mvc;

	@Autowired
	private JdbcTemplate jdbcTemplate;

	private CatalogFixtures fixtures;

	@BeforeEach
	void insertCatalog() {
		fixtures = new CatalogFixtures(jdbcTemplate);
		fixtures.clear();
		// Inserted out of order on purpose: the options must follow positions, not ids.
		long accessories = fixtures.category("accesorios", "Accesorios", SizeType.ONE_SIZE, 4);
		long trousers = fixtures.category("pantalones-y-shorts", "Pantalones y shorts", SizeType.BOTTOM, 3);
		long shirts = fixtures.category("camisetas-y-tops", "Camisetas y tops", SizeType.LETTER, 1);
		long black = fixtures.color("negro", "Negro");
		long beige = fixtures.color("beige", "Beige");
		long blue = fixtures.color("azul", "Azul");

		long basic = product("basica", shirts, 4_000_000, Section.MEN, 1);
		long basicBlack = fixtures.productColor(basic, black, 1);
		fixtures.variant(basicBlack, "S", 2, 5);
		fixtures.variant(basicBlack, "M", 3, 0);
		fixtures.variant(basicBlack, "L", 4, 2);
		long basicBeige = fixtures.productColor(basic, beige, 2);
		fixtures.variant(basicBeige, "S", 2, 0);
		fixtures.variant(basicBeige, "M", 3, 3);

		long oversize = product("oversize", shirts, 6_000_000, Section.MEN, 2);
		fixtures.variant(fixtures.productColor(oversize, black, 1), "M", 3, 0);
		fixtures.variant(fixtures.productColor(oversize, blue, 2), "L", 4, 4);

		long cargo = product("cargo", trousers, 15_000_000, Section.MEN, 3);
		long cargoBeige = fixtures.productColor(cargo, beige, 1);
		fixtures.variant(cargoBeige, "30", 2, 2);
		fixtures.variant(cargoBeige, "32", 3, 0);
		long cargoBlack = fixtures.productColor(cargo, black, 2);
		fixtures.variant(cargoBlack, "30", 2, 0);
		fixtures.variant(cargoBlack, "32", 3, 1);

		long cap = product("gorra", accessories, 4_000_000, Section.UNISEX, 4);
		fixtures.variant(fixtures.productColor(cap, black, 1), "Única", 1, 1);

		long skirt = product("falda", shirts, 9_000_000, Section.WOMEN, 5);
		fixtures.variant(fixtures.productColor(skirt, blue, 1), "XL", 5, 1);
	}

	private long product(String slug, long category, long priceCents, Section section, int age) {
		long product = fixtures.product(slug, slug, category, priceCents, section);
		fixtures.createdAt(product, START.plusSeconds(age));
		return product;
	}

	/** The men section, which includes the unisex cap, with the given query. */
	private MvcTestResult men(String query) {
		MvcTestResult result = mvc.get().uri("/api/products?section=men&" + query).exchange();
		assertThat(result).hasStatus(HttpStatus.OK);
		return result;
	}

	private static void assertSlugs(MvcTestResult result, String slugs) {
		String[] expected = slugs.isEmpty() ? new String[0] : slugs.split(" ");
		assertThat(result).bodyJson().extractingPath("$.items[*].slug").asArray().containsExactly((Object[]) expected);
		assertThat(result).bodyJson().extractingPath("$.total").isEqualTo(expected.length);
	}

	@ParameterizedTest
	@CsvSource({
			"category=camisetas-y-tops, oversize basica",
			"category=camisetas-y-tops&category=accesorios, gorra oversize basica",
			"color=beige, cargo basica",
			"color=beige&color=azul, cargo oversize basica",
			"size=L, oversize basica",
			"size=M&size=30, cargo oversize basica",
			"size=Única, gorra",
			"minPriceCents=5000000, cargo oversize",
			"maxPriceCents=4000000, gorra basica",
			"minPriceCents=4000000&maxPriceCents=6000000, gorra oversize basica",
			"category=camisetas-y-tops&color=negro&maxPriceCents=5000000, basica",
			"color=negro&size=32, cargo",
			"color=azul&size=S, ''",
			"size=XL, ''" })
	void filtersKeepWhatMatches(String query, String slugs) {
		assertSlugs(men(query), slugs);
	}

	@ParameterizedTest
	@CsvSource({
			"size=M&color=negro, oversize basica, negro negro, true true",
			"size=M&color=beige, basica, beige, false",
			"size=32&color=beige, cargo, beige, true",
			"size=S&color=beige, basica, beige, true",
			"color=beige, cargo basica, beige beige, false false",
			"color=negro&color=beige, gorra cargo oversize basica, negro beige negro negro, false false true false",
			"size=M, oversize basica, negro beige, true false",
			"size=32, cargo, negro, false",
			"color=negro, gorra cargo oversize basica, negro negro negro negro, false false true false" })
	void theCardShowsTheFilteredColorAndWhetherThatCombinationIsSoldOut(String query, String slugs, String colors,
			String soldOut) {
		MvcTestResult result = men(query);

		assertSlugs(result, slugs);
		assertThat(result).bodyJson().extractingPath("$.items[*].colorSlug").asArray()
				.containsExactly((Object[]) colors.split(" "));
		Object[] expectedSoldOut = Arrays.stream(soldOut.split(" ")).map(Boolean::valueOf).toArray();
		assertThat(result).bodyJson().extractingPath("$.items[*].soldOut").asArray().containsExactly(expectedSoldOut);
	}

	@ParameterizedTest
	@CsvSource({
			"sort=newest, gorra cargo oversize basica",
			"sort=price_asc, gorra basica oversize cargo",
			"sort=price_desc, cargo oversize gorra basica",
			"sort=cheapest, gorra cargo oversize basica",
			"sort=price_asc&color=beige, basica cargo" })
	void sortsByNewestOrPrice(String query, String slugs) {
		assertSlugs(men(query), slugs);
	}

	@Test
	void theTotalCountsEveryMatchAlsoBeyondTheLimit() {
		MvcTestResult result = men("color=negro&limit=1");

		assertThat(result).bodyJson().extractingPath("$.total").isEqualTo(4);
		assertThat(result).bodyJson().extractingPath("$.items").asArray().hasSize(1);
	}

	@ParameterizedTest
	@ValueSource(strings = { "minPriceCents=abc", "maxPriceCents=1.5", "minPriceCents=-1",
			"minPriceCents=10&maxPriceCents=5" })
	void anInvalidPriceRangeIsRejected(String query) {
		MvcTestResult result = mvc.get().uri("/api/products?" + query).exchange();

		assertThat(result).hasStatus(HttpStatus.BAD_REQUEST);
		assertThat(result).bodyJson().extractingPath("$.code").isEqualTo("INVALID_PRICE_RANGE");
		assertThat(result).bodyJson().extractingPath("$.message").isEqualTo("Revisa el rango de precios.");
	}

	@ParameterizedTest
	@ValueSource(strings = { "minPriceCents=&maxPriceCents=", "maxPriceCents=99999999999999999999",
			"category=zapatos", "size=ZZ", "color=rosado" })
	void emptyUnknownOrHugeValuesDoNotNarrowTheList(String query) {
		assertSlugs(men(query), "gorra cargo oversize basica");
	}

	@Test
	void anUnknownValueNextToAKnownOneIsIgnored() {
		assertSlugs(men("color=beige&color=rosado"), "cargo basica");
	}

	@ParameterizedTest
	@ValueSource(strings = { "' OR '1'='1", "negro'; DROP TABLE products; --", "%", "_" })
	void attackTextInAnyParameterChangesNothing(String attack) {
		MvcTestResult result = mvc.get().uri("/api/products").param("section", "men").param("category", attack)
				.param("size", attack).param("color", attack).param("sort", attack).exchange();

		assertThat(result).hasStatus(HttpStatus.OK);
		assertSlugs(result, "gorra cargo oversize basica");
		assertThat(jdbcTemplate.queryForObject("SELECT count(*) FROM products", Integer.class)).isEqualTo(5);
	}

	@ParameterizedTest
	@CsvSource({ "category, camisetas-y\u0000-tops, oversize basica", "size, \u0000L, oversize basica",
			"color, bei\u0000ge, cargo basica" })
	void theNullCharacterTheDatabaseRejectsIsDropped(String filter, String value, String slugs) {
		MvcTestResult result = mvc.get().uri("/api/products").param("section", "men").param(filter, value).exchange();

		assertThat(result).hasStatus(HttpStatus.OK);
		assertSlugs(result, slugs);
	}

	@ParameterizedTest
	@ValueSource(strings = { "", "color=beige&size=M&maxPriceCents=1" })
	void offersTheOptionsOfTheSectionWhateverIsApplied(String applied) {
		MvcTestResult result = men(applied);

		assertThat(result).bodyJson().extractingPath("$.filters.categories[*].slug").asArray()
				.containsExactly("camisetas-y-tops", "pantalones-y-shorts", "accesorios");
		assertThat(result).bodyJson().extractingPath("$.filters.categories[0].name").isEqualTo("Camisetas y tops");
		assertThat(result).bodyJson().extractingPath("$.filters.sizes").asArray()
				.containsExactly("S", "M", "L", "30", "32", "Única");
		assertThat(result).bodyJson().extractingPath("$.filters.colors[*].name").asArray()
				.containsExactly("Azul", "Beige", "Negro");
		assertThat(result).bodyJson().extractingPath("$.filters.colors[0].slug").isEqualTo("azul");
	}

	@Test
	void waistSizesOfMenAndWomenGoFromSmallestToLargest() {
		long jean = product("jean", jdbcTemplate.queryForObject(
				"SELECT id FROM categories WHERE slug = 'pantalones-y-shorts'", Long.class), 8_000_000, Section.WOMEN, 6);
		long color = jdbcTemplate.queryForObject("SELECT id FROM colors WHERE slug = 'azul'", Long.class);
		long blueJean = fixtures.productColor(jean, color, 1);
		// Both size systems count their positions from 1, so the position alone would mix them.
		fixtures.variant(blueJean, "8", 2, 1);
		fixtures.variant(blueJean, "14", 5, 1);

		MvcTestResult result = mvc.get().uri("/api/products").exchange();

		assertThat(result).bodyJson().extractingPath("$.filters.sizes").asArray()
				.containsExactly("S", "M", "L", "XL", "8", "14", "30", "32", "Única");
	}

}
