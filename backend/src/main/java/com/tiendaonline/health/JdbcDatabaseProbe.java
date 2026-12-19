package com.tiendaonline.health;

import javax.sql.DataSource;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Component;

/**
 * Real database probe: runs {@code SELECT 1} with a 5-second query limit (research.md, D4/D5).
 * Waiting for a connection is limited separately by the pool settings in application.yml.
 */
@Component
class JdbcDatabaseProbe implements DatabaseProbe {

	static final int QUERY_TIMEOUT_SECONDS = 5;

	private final JdbcTemplate jdbcTemplate;

	JdbcDatabaseProbe(DataSource dataSource) {
		this.jdbcTemplate = new JdbcTemplate(dataSource);
		this.jdbcTemplate.setQueryTimeout(QUERY_TIMEOUT_SECONDS);
	}

	@Override
	public void check() {
		jdbcTemplate.queryForObject("SELECT 1", Integer.class);
	}

}
