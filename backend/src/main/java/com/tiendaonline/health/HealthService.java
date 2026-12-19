package com.tiendaonline.health;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;

/**
 * Decides whether the system is healthy (the business rule lives here, not in the controller).
 *
 * <p>When the database fails it logs a WARN with the failing component and the error type only:
 * exception messages may contain the database address or user, so they are never logged.
 */
@Service
public class HealthService {

	private static final Logger log = LoggerFactory.getLogger(HealthService.class);

	private final DatabaseProbe databaseProbe;

	public HealthService(DatabaseProbe databaseProbe) {
		this.databaseProbe = databaseProbe;
	}

	public HealthStatus check() {
		try {
			databaseProbe.check();
			return HealthStatus.UP;
		}
		catch (RuntimeException ex) {
			log.warn("Comprobación de salud fallida: pieza=database, error={}", ex.getClass().getSimpleName());
			return HealthStatus.DATABASE_UNAVAILABLE;
		}
	}

}
