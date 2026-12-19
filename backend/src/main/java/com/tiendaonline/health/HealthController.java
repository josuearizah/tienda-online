package com.tiendaonline.health;

import com.tiendaonline.shared.api.ApiError;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * GET /api/health (contracts/health-api.md). Only translates the service decision into HTTP; the
 * rule itself lives in {@link HealthService}.
 */
@RestController
@RequestMapping("/api/health")
class HealthController {

	static final ApiError DATABASE_UNAVAILABLE = new ApiError("DATABASE_UNAVAILABLE",
			"Hay un problema temporal. Inténtalo de nuevo en unos minutos.");

	private final HealthService healthService;

	HealthController(HealthService healthService) {
		this.healthService = healthService;
	}

	@GetMapping
	ResponseEntity<?> health() {
		return switch (healthService.check()) {
			case UP -> ResponseEntity.ok(HealthResponse.UP);
			case DATABASE_UNAVAILABLE -> ResponseEntity.status(HttpStatus.SERVICE_UNAVAILABLE).body(DATABASE_UNAVAILABLE);
		};
	}

}
