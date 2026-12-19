package com.tiendaonline;

import static org.assertj.core.api.Assertions.assertThat;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.test.context.ActiveProfiles;

/**
 * The database schema is managed only by versioned migrations: after startup, the first migration
 * must be recorded as successfully applied.
 */
@SpringBootTest
@ActiveProfiles("test")
class MigrationsTest {

	@Autowired
	private JdbcTemplate jdbcTemplate;

	@Test
	void firstMigrationIsAppliedSuccessfully() {
		Integer applied = jdbcTemplate.queryForObject(
				"SELECT count(*) FROM flyway_schema_history WHERE version = '1' AND success", Integer.class);

		assertThat(applied).isEqualTo(1);
	}

}
