package com.tiendaonline;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.transaction.annotation.Transactional;

/**
 * The database schema is managed only by versioned migrations: after startup they must be recorded
 * as successfully applied, and the catalog tables (specs/002-public-catalog/data-model.md) must
 * reject invalid rows by themselves. Each test is rolled back, and uses "test-" slugs so it never
 * collides with the demo catalog.
 */
@SpringBootTest
@ActiveProfiles("test")
@Transactional
class MigrationsTest {

	@Autowired
	private JdbcTemplate jdbcTemplate;

	@Test
	void firstMigrationIsAppliedSuccessfully() {
		assertThat(appliedMigrations("1")).isEqualTo(1);
	}

	@Test
	void catalogSchemaMigrationIsAppliedSuccessfully() {
		assertThat(appliedMigrations("2")).isEqualTo(1);
	}

	@Test
	void unaccentExtensionIsAvailable() {
		assertThat(jdbcTemplate.queryForObject("SELECT unaccent('Pantalón')", String.class))
				.isEqualTo("Pantalon");
	}

	@Test
	void categorySlugIsUnique() {
		insertCategory("test-category", "LETTER");

		assertRejected(() -> insertCategory("test-category", "LETTER"));
	}

	@Test
	void categorySizeTypeIsLimitedToTheKnownValues() {
		assertRejected(() -> insertCategory("test-category", "OTHER"));
	}

	@Test
	void productSlugIsUnique() {
		long category = insertCategory("test-category", "LETTER");
		insertProduct("test-product", category, 100, "MEN");

		assertRejected(() -> insertProduct("test-product", category, 100, "MEN"));
	}

	@Test
	void productPriceMustBeGreaterThanZero() {
		long category = insertCategory("test-category", "LETTER");

		assertRejected(() -> insertProduct("test-product", category, 0, "MEN"));
	}

	@Test
	void productSectionIsLimitedToTheKnownValues() {
		long category = insertCategory("test-category", "LETTER");

		assertRejected(() -> insertProduct("test-product", category, 100, "KIDS"));
	}

	@Test
	void colorSlugIsUnique() {
		insertColor("test-color");

		assertRejected(() -> insertColor("test-color"));
	}

	@Test
	void aProductHasEachColorOnlyOnce() {
		long product = insertProduct("test-product", insertCategory("test-category", "LETTER"), 100, "MEN");
		long color = insertColor("test-color");
		insertProductColor(product, color, "/products/test.webp");

		assertRejected(() -> insertProductColor(product, color, "/products/test-2.webp"));
	}

	@Test
	void aProductColorNeedsAPhoto() {
		long product = insertProduct("test-product", insertCategory("test-category", "LETTER"), 100, "MEN");
		long color = insertColor("test-color");

		assertRejected(() -> insertProductColor(product, color, "  "));
	}

	@Test
	void aColorHasEachSizeOnlyOnce() {
		long productColor = insertSampleProductColor();
		insertVariant(productColor, "M", 1);

		assertRejected(() -> insertVariant(productColor, "M", 2));
	}

	@Test
	void stockCanBeZeroButNotNegative() {
		long productColor = insertSampleProductColor();
		insertVariant(productColor, "S", 0);

		assertRejected(() -> insertVariant(productColor, "M", -1));
	}

	private Integer appliedMigrations(String version) {
		return jdbcTemplate.queryForObject(
				"SELECT count(*) FROM flyway_schema_history WHERE version = ? AND success", Integer.class, version);
	}

	private void assertRejected(Runnable insert) {
		assertThatThrownBy(insert::run).isInstanceOf(DataIntegrityViolationException.class);
	}

	private long insertCategory(String slug, String sizeType) {
		return insert("INSERT INTO categories (slug, name, size_type, allows_unisex, position) "
				+ "VALUES (?, 'Test', ?, false, 99) RETURNING id", slug, sizeType);
	}

	private long insertProduct(String slug, long category, long priceCents, String section) {
		return insert("INSERT INTO products (slug, name, description, price_cents, category_id, section) "
				+ "VALUES (?, 'Test', 'Test', ?, ?, ?) RETURNING id", slug, priceCents, category, section);
	}

	private long insertColor(String slug) {
		return insert("INSERT INTO colors (slug, name) VALUES (?, 'Test') RETURNING id", slug);
	}

	private long insertProductColor(long product, long color, String imagePath) {
		return insert("INSERT INTO product_colors (product_id, color_id, image_path, position) "
				+ "VALUES (?, ?, ?, 1) RETURNING id", product, color, imagePath);
	}

	private long insertSampleProductColor() {
		long product = insertProduct("test-product", insertCategory("test-category", "LETTER"), 100, "MEN");
		return insertProductColor(product, insertColor("test-color"), "/products/test.webp");
	}

	private long insertVariant(long productColor, String size, int stock) {
		return insert("INSERT INTO variants (product_color_id, size, size_position, stock) "
				+ "VALUES (?, ?, 1, ?) RETURNING id", productColor, size, stock);
	}

	private long insert(String sql, Object... arguments) {
		return jdbcTemplate.queryForObject(sql, Long.class, arguments);
	}

}
