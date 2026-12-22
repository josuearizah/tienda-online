package com.tiendaonline.catalog;

import static org.assertj.core.api.Assertions.assertThat;

import java.nio.file.Files;
import java.nio.file.Path;
import java.util.List;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.test.context.ActiveProfiles;

/**
 * The demo catalog loaded by migration is the approved list
 * (specs/002-public-catalog/demo-catalog.md) and respects the size and unisex rules of
 * data-model.md. It only reads.
 */
@SpringBootTest
@ActiveProfiles("test")
class DemoCatalogTest {

	@Autowired
	private JdbcTemplate jdbc;

	@Test
	void thereAre24ProductsSixPerCategory() {
		assertThat(strings("SELECT c.slug || ':' || count(*) FROM products p JOIN categories c ON c.id = p.category_id "
				+ "GROUP BY c.slug, c.position ORDER BY c.position"))
				.containsExactly("camisetas-y-tops:6", "buzos-y-chaquetas:6", "pantalones-y-shorts:6", "accesorios:6");
	}

	@Test
	void sectionsAreSplitAsApproved() {
		assertThat(strings("SELECT section || ':' || count(*) FROM products GROUP BY section ORDER BY section"))
				.containsExactly("MEN:6", "UNISEX:10", "WOMEN:8");
	}

	@Test
	void everyProductColorHasItsOwnPhotoFile() {
		List<String> paths = strings("SELECT image_path FROM product_colors");

		assertThat(paths).hasSize(42).doesNotHaveDuplicates().allSatisfy(path -> assertThat(
				Files.isRegularFile(Path.of("..", "frontend", "public").resolve(path.substring(1)))).as(path).isTrue());
	}

	@Test
	void everyColorOffersExactlyTheSizesOfItsCategory() {
		List<String> wrong = strings("""
				SELECT p.slug || ':' || string_agg(v.size, ',' ORDER BY v.size_position)
				FROM products p
				JOIN categories c ON c.id = p.category_id
				JOIN product_colors pc ON pc.product_id = p.id
				LEFT JOIN variants v ON v.product_color_id = pc.id
				GROUP BY pc.id, p.slug, p.section, c.size_type
				HAVING coalesce(string_agg(v.size, ',' ORDER BY v.size_position), '') <> CASE
				    WHEN c.size_type = 'LETTER' THEN 'XS,S,M,L,XL'
				    WHEN c.size_type = 'ONE_SIZE' THEN 'Única'
				    WHEN p.section = 'WOMEN' THEN '6,8,10,12,14'
				    ELSE '28,30,32,34,36' END
				""");

		assertThat(wrong).isEmpty();
	}

	@Test
	void unisexProductsOnlyExistWhereTheCategoryAllowsIt() {
		assertThat(strings("SELECT p.slug FROM products p JOIN categories c ON c.id = p.category_id "
				+ "WHERE p.section = 'UNISEX' AND NOT c.allows_unisex")).isEmpty();
		assertThat(strings("SELECT slug FROM categories WHERE NOT allows_unisex"))
				.containsExactly("pantalones-y-shorts");
	}

	@Test
	void twoProductsAreCompletelySoldOut() {
		assertThat(strings("SELECT p.slug FROM products p JOIN product_colors pc ON pc.product_id = p.id "
				+ "JOIN variants v ON v.product_color_id = pc.id GROUP BY p.slug HAVING max(v.stock) = 0 ORDER BY p.slug"))
				.containsExactly("jogger-trote", "rinonera-pista");
	}

	@Test
	void theFourNewestProductsFollowTheApprovedOrder() {
		assertThat(strings("SELECT slug FROM products ORDER BY created_at DESC LIMIT 4")).containsExactly(
				"camiseta-oversize-asfalto", "buzo-con-capota-nocturno", "pantalon-cargo-distrito", "gorra-cumbre");
	}

	private List<String> strings(String sql) {
		return jdbc.queryForList(sql, String.class);
	}

}
