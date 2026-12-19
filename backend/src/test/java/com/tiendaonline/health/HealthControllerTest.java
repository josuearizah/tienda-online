package com.tiendaonline.health;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.BDDMockito.given;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.webmvc.test.autoconfigure.WebMvcTest;
import org.springframework.http.HttpStatus;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.assertj.MockMvcTester;
import org.springframework.test.web.servlet.assertj.MvcTestResult;

/** HTTP contract of GET /api/health (contracts/health-api.md), with the service simulated. */
@WebMvcTest(HealthController.class)
@ActiveProfiles("test")
class HealthControllerTest {

	@Autowired
	private MockMvcTester mvc;

	@MockitoBean
	private HealthService healthService;

	@Test
	void returns200WithStatusUpWhenHealthy() {
		given(healthService.check()).willReturn(HealthStatus.UP);

		MvcTestResult result = mvc.get().uri("/api/health").exchange();

		assertThat(result).hasStatus(HttpStatus.OK);
		assertThat(result).bodyJson().isLenientlyEqualTo("""
				{ "status": "UP" }
				""");
	}

	@Test
	void returns503WithStableCodeAndSpanishMessageWhenTheDatabaseIsUnavailable() {
		given(healthService.check()).willReturn(HealthStatus.DATABASE_UNAVAILABLE);

		MvcTestResult result = mvc.get().uri("/api/health").exchange();

		assertThat(result).hasStatus(HttpStatus.SERVICE_UNAVAILABLE);
		assertThat(result).bodyJson().isStrictlyEqualTo("""
				{
				  "code": "DATABASE_UNAVAILABLE",
				  "message": "Hay un problema temporal. Inténtalo de nuevo en unos minutos."
				}
				""");
	}

}
