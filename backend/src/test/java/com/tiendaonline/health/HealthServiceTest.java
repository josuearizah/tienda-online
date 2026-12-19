package com.tiendaonline.health;

import static org.assertj.core.api.Assertions.assertThat;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.springframework.boot.test.system.CapturedOutput;
import org.springframework.boot.test.system.OutputCaptureExtension;
import org.springframework.dao.DataAccessResourceFailureException;
import org.springframework.dao.QueryTimeoutException;

@ExtendWith(OutputCaptureExtension.class)
class HealthServiceTest {

	private static final String SENSITIVE_DETAIL = "jdbc:postgresql://db.internal:5432/tienda user=tienda_app password=s3cr3t";

	@Test
	void reportsUpWhenTheDatabaseResponds() {
		HealthService service = new HealthService(() -> {
		});

		assertThat(service.check()).isEqualTo(HealthStatus.UP);
	}

	@Test
	void reportsDatabaseUnavailableWhenTheDatabaseFails(CapturedOutput output) {
		HealthService service = new HealthService(() -> {
			throw new DataAccessResourceFailureException(SENSITIVE_DETAIL);
		});

		assertThat(service.check()).isEqualTo(HealthStatus.DATABASE_UNAVAILABLE);
		assertThat(output).contains("WARN").contains("pieza=database").contains("DataAccessResourceFailureException");
	}

	@Test
	void reportsDatabaseUnavailableWhenTheDatabaseIsTooSlow(CapturedOutput output) {
		HealthService service = new HealthService(() -> {
			throw new QueryTimeoutException(SENSITIVE_DETAIL);
		});

		assertThat(service.check()).isEqualTo(HealthStatus.DATABASE_UNAVAILABLE);
		assertThat(output).contains("pieza=database").contains("QueryTimeoutException");
	}

	@Test
	void neverLogsConnectionDetailsOrCredentials(CapturedOutput output) {
		HealthService service = new HealthService(() -> {
			throw new DataAccessResourceFailureException(SENSITIVE_DETAIL);
		});

		service.check();

		assertThat(output).doesNotContain("s3cr3t").doesNotContain("db.internal").doesNotContain("tienda_app");
	}

}
