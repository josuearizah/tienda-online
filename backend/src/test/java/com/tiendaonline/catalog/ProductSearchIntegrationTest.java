package com.tiendaonline.catalog;

import static org.assertj.core.api.Assertions.assertThat;

import java.time.Instant;
import java.util.Map;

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

/** GET /api/products?q=: search by name in the whole store (RF-011, research.md D6). */
@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
@Transactional
class ProductSearchIntegrationTest {

	private static final Instant START = Instant.parse("2026-01-01T00:00:00Z");

	/** Longer than the 100 characters a search uses. */
	private static final String LONG_NAME = "Larga " + "a".repeat(120);

	@Autowired
	private MockMvcTester mvc;

	@Autowired
	private JdbcTemplate jdbcTemplate;

	private CatalogFixtures fixtures;

	@BeforeEach
	void insertCatalog() {
		fixtures = new CatalogFixtures(jdbcTemplate);
		fixtures.clear();
		long trousers = fixtures.category("pantalones-y-shorts", "Pantalones y shorts", SizeType.BOTTOM, 2);
		long shirts = fixtures.category("camisetas-y-tops", "Camisetas y tops", SizeType.LETTER, 1);
		long black = fixtures.color("negro", "Negro");
		long white = fixtures.color("blanco", "Blanco");

		product("pantalon", "Pantalón CARGO", trousers, Section.MEN, 1, black, "30");
		product("nandu", "Camiseta Ñandú", shirts, Section.WOMEN, 2, white, "S");
		product("algodon", "Camiseta 100% algodón", shirts, Section.MEN, 3, black, "M");
		product("guion", "Buzo snake_case", shirts, Section.MEN, 4, black, "L");
		product("barra", "Gorra a\\b", shirts, Section.MEN, 5, black, "L");
		product("larga", LONG_NAME, shirts, Section.MEN, 6, black, "L");
	}

	private void product(String slug, String name, long category, Section section, int age, long color, String size) {
		long product = fixtures.product(slug, name, category, 4_000_000, section);
		fixtures.createdAt(product, START.plusSeconds(age));
		int sizePosition = Map.of("S", 2, "M", 3, "L", 4, "30", 2).get(size);
		fixtures.variant(fixtures.productColor(product, color, 1), size, sizePosition, 1);
	}

	private MvcTestResult search(String text, String... more) {
		var request = mvc.get().uri("/api/products").param("q", text);
		for (int i = 0; i < more.length; i += 2) {
			request = request.param(more[i], more[i + 1]);
		}
		MvcTestResult result = request.exchange();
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
			"pantalon, pantalon",
			"PANTALÓN, pantalon",
			"cargo, pantalon",
			"talón ca, pantalon",
			"'  cargo  ', pantalon",
			"nandu, nandu",
			"ÑANDÚ, nandu",
			"camiseta, algodon nandu",
			"zapato, ''" })
	void findsPartOfTheNameWhateverTheAccentsAndCase(String text, String slugs) {
		assertSlugs(search(text), slugs);
	}

	@ParameterizedTest
	@CsvSource({ "%, algodon", "100%, algodon", "_, guion", "\\, barra" })
	void symbolsAreOrdinaryCharacters(String text, String slugs) {
		assertSlugs(search(text), slugs);
	}

	@ParameterizedTest
	@ValueSource(strings = { "", "   " })
	void aBlankSearchListsTheWholeStore(String text) {
		assertSlugs(search(text), "larga barra guion algodon nandu pantalon");
	}

	@ParameterizedTest
	@ValueSource(strings = { "' OR 1=1 --", "cargo'; DROP TABLE products; --", "<script>alert(1)</script>", "%' OR '%'='" })
	void attackTextFindsNothingAndChangesNothing(String attack) {
		assertSlugs(search(attack), "");
		assertThat(jdbcTemplate.queryForObject("SELECT count(*) FROM products", Integer.class)).isEqualTo(6);
	}

	@Test
	void theNullCharacterTheDatabaseRejectsIsDropped() {
		assertSlugs(search("car\u0000go"), "pantalon");
	}

	@Test
	void onlyTheFirst100CharactersAreUsed() {
		// The text matches the long name up to character 100 and differs after it.
		assertSlugs(search(LONG_NAME.substring(0, 100) + "zzz"), "larga");
		assertSlugs(search("a".repeat(5000)), "larga");
	}

	@Test
	void combinesWithSectionFiltersAndOrder() {
		assertSlugs(search("camiseta", "section", "women"), "nandu");
		assertSlugs(search("camiseta", "color", "negro"), "algodon");
		assertSlugs(search("camiseta", "sort", "price_asc"), "algodon nandu");
	}

	@Test
	void theOptionsAreThoseOfTheProductsFoundWhateverIsFiltered() {
		MvcTestResult result = search("camiseta", "color", "negro");

		assertThat(result).bodyJson().extractingPath("$.filters.categories[*].slug").asArray()
				.containsExactly("camisetas-y-tops");
		assertThat(result).bodyJson().extractingPath("$.filters.sizes").asArray().containsExactly("S", "M");
		assertThat(result).bodyJson().extractingPath("$.filters.colors[*].slug").asArray()
				.containsExactly("blanco", "negro");
	}

	@Test
	void aSearchWithoutResultsOffersNoOptions() {
		MvcTestResult result = search("zapato");

		assertThat(result).bodyJson().extractingPath("$.filters.categories").asArray().isEmpty();
		assertThat(result).bodyJson().extractingPath("$.filters.sizes").asArray().isEmpty();
		assertThat(result).bodyJson().extractingPath("$.filters.colors").asArray().isEmpty();
	}

}
