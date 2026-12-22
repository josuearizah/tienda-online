package com.tiendaonline.catalog;

import static org.assertj.core.api.Assertions.assertThat;

import java.time.Instant;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.CsvSource;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.HttpStatus;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.assertj.MockMvcTester;
import org.springframework.test.web.servlet.assertj.MvcTestResult;
import org.springframework.transaction.annotation.Transactional;

/** GET /api/products: the listing of a section (contracts/catalog-api.md). */
@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
@Transactional
class ProductListIntegrationTest {

	private static final Instant START = Instant.parse("2026-01-01T00:00:00Z");

	@Autowired
	private MockMvcTester mvc;

	@Autowired
	private JdbcTemplate jdbcTemplate;

	private CatalogFixtures fixtures;

	private long category;

	private long black;

	private long white;

	@BeforeEach
	void emptyCatalog() {
		fixtures = new CatalogFixtures(jdbcTemplate);
		fixtures.clear();
		category = fixtures.category("camisetas-y-tops", "Camisetas y tops", SizeType.LETTER, 1);
		black = fixtures.color("negro", "Negro");
		white = fixtures.color("blanco", "Blanco");
	}

	/** A product with one black color in size M. The higher the age, the newer it is. */
	private long product(String slug, Section section, int age, int stock) {
		long product = fixtures.product(slug, slug, category, 4_990_000, section);
		fixtures.createdAt(product, START.plusSeconds(age));
		fixtures.variant(fixtures.productColor(product, black, 1), "M", 1, stock);
		return product;
	}

	private MvcTestResult list(String query) {
		MvcTestResult result = mvc.get().uri("/api/products" + query).exchange();
		assertThat(result).hasStatus(HttpStatus.OK);
		return result;
	}

	@ParameterizedTest
	@CsvSource({ "men, unisex, hombre", "women, mujer, unisex" })
	void aSectionShowsItsProductsAndTheUnisexOnesNewestFirst(String section, String first, String second) {
		product("hombre", Section.MEN, 1, 5);
		product("unisex", Section.UNISEX, 2, 5);
		product("mujer", Section.WOMEN, 3, 5);

		MvcTestResult result = list("?section=" + section);

		assertThat(result).bodyJson().extractingPath("$.total").isEqualTo(2);
		assertThat(result).bodyJson().extractingPath("$.items[*].slug").asArray().containsExactly(first, second);
	}

	@ParameterizedTest
	@CsvSource({ "''", "?section=ninos" })
	void withoutAKnownSectionTheWholeStoreIsListed(String query) {
		product("hombre", Section.MEN, 1, 5);
		product("mujer", Section.WOMEN, 2, 5);

		assertThat(list(query)).bodyJson().extractingPath("$.items[*].slug").asArray()
				.containsExactly("mujer", "hombre");
	}

	@Test
	void eachItemCarriesWhatTheCardShows() {
		product("basica", Section.MEN, 1, 5);

		MvcTestResult result = list("");

		assertThat(result).bodyJson().extractingPath("$.items[0].name").isEqualTo("basica");
		assertThat(result).bodyJson().extractingPath("$.items[0].priceCents").isEqualTo(4_990_000);
		assertThat(result).bodyJson().extractingPath("$.items[0].colorSlug").isEqualTo("negro");
		assertThat(result).bodyJson().extractingPath("$.items[0].imagePath").asString().startsWith("/products/");
		assertThat(result).bodyJson().extractingPath("$.items[0].soldOut").isEqualTo(false);
		// Stock quantities never leave the server.
		assertThat(result).bodyText().doesNotContain("stock");
	}

	@ParameterizedTest
	@CsvSource({ "'', 12", "?limit=24, 13", "?limit=2, 2", "?limit=0, 1", "?limit=-5, 1", "?limit=99999999999, 13",
			"?limit=abc, 12", "?limit=, 12" })
	void limitSetsHowManyItemsComeAndTotalCountsAll(String query, int expected) {
		for (int age = 1; age <= 13; age++) {
			product("producto-" + age, Section.MEN, age, 5);
		}

		MvcTestResult result = list(query);

		assertThat(result).bodyJson().extractingPath("$.total").isEqualTo(13);
		assertThat(result).bodyJson().extractingPath("$.items").asArray().hasSize(expected);
	}

	@Test
	void limitNeverGoesOver240() {
		for (int age = 1; age <= 241; age++) {
			product("producto-" + age, Section.MEN, age, 5);
		}

		assertThat(list("?limit=1000")).bodyJson().extractingPath("$.items").asArray().hasSize(240);
	}

	@Test
	void aProductIsSoldOutOnlyWhenNoColorOrSizeHasStock() {
		long withStockInWhite = product("queda-blanco", Section.MEN, 2, 0);
		fixtures.variant(fixtures.productColor(withStockInWhite, white, 2), "M", 1, 1);
		product("agotado", Section.MEN, 1, 0);

		MvcTestResult result = list("");

		assertThat(result).bodyJson().extractingPath("$.items[*].soldOut").asArray().containsExactly(false, true);
		// The card shows the first color with stock or, if none has, the first color.
		assertThat(result).bodyJson().extractingPath("$.items[*].colorSlug").asArray()
				.containsExactly("blanco", "negro");
	}

	@Test
	void aProductWithoutColorsHasNoPhotoAndIsSoldOut() {
		fixtures.product("sin-colores", "Sin colores", category, 4_990_000, Section.MEN);

		MvcTestResult result = list("");

		assertThat(result).bodyJson().extractingPath("$.items[0].imagePath").isNull();
		assertThat(result).bodyJson().extractingPath("$.items[0].soldOut").isEqualTo(true);
	}

}
