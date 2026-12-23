package com.tiendaonline.catalog;

import java.sql.Timestamp;
import java.time.Instant;

import org.springframework.jdbc.core.JdbcTemplate;

/**
 * Test data for the catalog. Tests empty the tables inside their own transaction and insert what
 * they need, so they never depend on the demo catalog (research.md, D7).
 */
class CatalogFixtures {

	private final JdbcTemplate jdbc;

	CatalogFixtures(JdbcTemplate jdbc) {
		this.jdbc = jdbc;
	}

	void clear() {
		for (String table : new String[] { "variants", "product_colors", "products", "colors", "categories" }) {
			jdbc.update("DELETE FROM " + table);
		}
	}

	long category(String slug, String name, SizeType sizeType, int position) {
		return insert("INSERT INTO categories (slug, name, size_type, allows_unisex, position) "
				+ "VALUES (?, ?, ?, ?, ?) RETURNING id", slug, name, sizeType.name(), sizeType != SizeType.BOTTOM,
				position);
	}

	long product(String slug, String name, long category, long priceCents, Section section) {
		return insert("INSERT INTO products (slug, name, description, price_cents, category_id, section) "
				+ "VALUES (?, ?, ?, ?, ?, ?) RETURNING id", slug, name, "Descripción de " + name, priceCents, category,
				section.name());
	}

	/** Every row of a test transaction gets the same now(), so the order is set by hand. */
	void createdAt(long product, Instant createdAt) {
		jdbc.update("UPDATE products SET created_at = ? WHERE id = ?", Timestamp.from(createdAt), product);
	}

	long color(String slug, String name) {
		return insert("INSERT INTO colors (slug, name) VALUES (?, ?) RETURNING id", slug, name);
	}

	long productColor(long product, long color, int position) {
		return insert("INSERT INTO product_colors (product_id, color_id, image_path, position) "
				+ "VALUES (?, ?, ?, ?) RETURNING id", product, color, "/products/" + product + "-" + color + ".webp",
				position);
	}

	long variant(long productColor, String size, int sizePosition, int stock) {
		return insert("INSERT INTO variants (product_color_id, size, size_position, stock) "
				+ "VALUES (?, ?, ?, ?) RETURNING id", productColor, size, sizePosition, stock);
	}

	private long insert(String sql, Object... arguments) {
		return jdbc.queryForObject(sql, Long.class, arguments);
	}

}
