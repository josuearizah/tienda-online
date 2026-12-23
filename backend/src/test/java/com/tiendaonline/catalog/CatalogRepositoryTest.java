package com.tiendaonline.catalog;

import static org.assertj.core.api.Assertions.assertThat;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.transaction.annotation.Transactional;

/** A product is read with its category, colors and sizes, in their display order. */
@SpringBootTest
@ActiveProfiles("test")
@Transactional
class CatalogRepositoryTest {

	@Autowired
	private JdbcTemplate jdbcTemplate;

	@Autowired
	private ProductRepository products;

	@BeforeEach
	void insertOneProduct() {
		CatalogFixtures fixtures = new CatalogFixtures(jdbcTemplate);
		fixtures.clear();
		long category = fixtures.category("pantalones-y-shorts", "Pantalones y shorts", SizeType.BOTTOM, 1);
		long product = fixtures.product("pantalon-cargo", "Pantalón cargo", category, 12_990_000, Section.MEN);
		// Inserted in reverse order on purpose: reading must follow the positions.
		long beige = fixtures.productColor(product, fixtures.color("beige", "Beige"), 2);
		long black = fixtures.productColor(product, fixtures.color("negro", "Negro"), 1);
		fixtures.variant(black, "32", 2, 0);
		fixtures.variant(black, "30", 1, 4);
		fixtures.variant(beige, "30", 1, 0);
	}

	@Test
	void readsAProductWithItsColorsAndSizesInOrder() {
		Product product = products.findBySlug("pantalon-cargo").orElseThrow();

		assertThat(product.getName()).isEqualTo("Pantalón cargo");
		assertThat(product.getPriceCents()).isEqualTo(12_990_000);
		assertThat(product.getSection()).isEqualTo(Section.MEN);
		assertThat(product.getCreatedAt()).isNotNull();
		assertThat(product.getCategory().getSlug()).isEqualTo("pantalones-y-shorts");
		assertThat(product.getCategory().getSizeType()).isEqualTo(SizeType.BOTTOM);
		assertThat(product.getColors()).extracting(color -> color.getColor().getSlug())
				.containsExactly("negro", "beige");

		ProductColor black = product.getColors().getFirst();
		assertThat(black.getImagePath()).startsWith("/products/");
		assertThat(black.getVariants()).extracting(Variant::getSize).containsExactly("30", "32");
		assertThat(black.getVariants()).extracting(Variant::isAvailable).containsExactly(true, false);
	}

	@Test
	void anUnknownSlugFindsNothing() {
		assertThat(products.findBySlug("no-existe")).isEmpty();
	}

}
