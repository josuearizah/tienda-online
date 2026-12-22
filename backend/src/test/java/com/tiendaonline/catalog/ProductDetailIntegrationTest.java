package com.tiendaonline.catalog;

import static org.assertj.core.api.Assertions.assertThat;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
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

/** GET /api/products/{slug}: the whole product page (contracts/catalog-api.md). */
@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
@Transactional
class ProductDetailIntegrationTest {

	@Autowired
	private MockMvcTester mvc;

	@Autowired
	private JdbcTemplate jdbcTemplate;

	@BeforeEach
	void insertOneProduct() {
		CatalogFixtures fixtures = new CatalogFixtures(jdbcTemplate);
		fixtures.clear();
		long category = fixtures.category("pantalones-y-shorts", "Pantalones y shorts", SizeType.BOTTOM, 1);
		long product = fixtures.product("pantalon-cargo", "Pantalón cargo", category, 12_990_000, Section.MEN);
		// Inserted in reverse order on purpose: the answer must follow the positions.
		long beige = fixtures.productColor(product, fixtures.color("beige", "Beige"), 2);
		long black = fixtures.productColor(product, fixtures.color("negro", "Negro"), 1);
		fixtures.variant(black, "32", 2, 0);
		fixtures.variant(black, "30", 1, 7);
		fixtures.variant(beige, "30", 1, 0);
	}

	private MvcTestResult detail(String slug) {
		return mvc.get().uri("/api/products/{slug}", slug).exchange();
	}

	@Test
	void describesTheProduct() {
		MvcTestResult result = detail("pantalon-cargo");

		assertThat(result).hasStatus(HttpStatus.OK);
		assertThat(result).bodyJson().extractingPath("$.slug").isEqualTo("pantalon-cargo");
		assertThat(result).bodyJson().extractingPath("$.name").isEqualTo("Pantalón cargo");
		assertThat(result).bodyJson().extractingPath("$.description").isEqualTo("Descripción de Pantalón cargo");
		assertThat(result).bodyJson().extractingPath("$.priceCents").isEqualTo(12_990_000);
		assertThat(result).bodyJson().extractingPath("$.category.slug").isEqualTo("pantalones-y-shorts");
		assertThat(result).bodyJson().extractingPath("$.category.name").isEqualTo("Pantalones y shorts");
		assertThat(result).bodyJson().extractingPath("$.section").isEqualTo("men");
	}

	@Test
	void listsColorsAndSizesInOrderWithTheirAvailability() {
		MvcTestResult result = detail("pantalon-cargo");

		assertThat(result).bodyJson().extractingPath("$.colors[*].slug").asArray().containsExactly("negro", "beige");
		assertThat(result).bodyJson().extractingPath("$.colors[0].name").isEqualTo("Negro");
		assertThat(result).bodyJson().extractingPath("$.colors[0].imagePath").asString().startsWith("/products/");
		assertThat(result).bodyJson().extractingPath("$.colors[0].sizes[*].size").asArray().containsExactly("30", "32");
		assertThat(result).bodyJson().extractingPath("$.colors[0].sizes[*].available").asArray()
				.containsExactly(true, false);
		assertThat(result).bodyJson().extractingPath("$.colors[1].sizes[*].available").asArray()
				.containsExactly(false);
	}

	@Test
	void neverRevealsStockQuantities() {
		MvcTestResult result = detail("pantalon-cargo");

		assertThat(result).hasStatus(HttpStatus.OK);
		assertThat(result).bodyText().doesNotContain("stock").doesNotContain("\"available\":7");
	}

	@ParameterizedTest
	@ValueSource(strings = { "no-existe", "PANTALON-CARGO", "' OR '1'='1", "pantalon-cargo'; DROP TABLE products; --",
			"pantalon%", "pantalon_cargo" })
	void anyOtherAddressIsNotFound(String slug) {
		MvcTestResult result = detail(slug);

		assertThat(result).hasStatus(HttpStatus.NOT_FOUND);
		assertThat(result).bodyJson().extractingPath("$.code").isEqualTo("PRODUCT_NOT_FOUND");
		assertThat(result).bodyJson().extractingPath("$.message").isEqualTo("No encontramos ese producto.");
		assertThat(jdbcTemplate.queryForObject("SELECT count(*) FROM products", Integer.class)).isEqualTo(1);
	}

}
