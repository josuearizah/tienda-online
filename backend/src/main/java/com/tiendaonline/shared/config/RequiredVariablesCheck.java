package com.tiendaonline.shared.config;

import java.util.ArrayList;
import java.util.List;
import org.springframework.boot.EnvironmentPostProcessor;
import org.springframework.boot.SpringApplication;
import org.springframework.core.Ordered;
import org.springframework.core.env.ConfigurableEnvironment;
import org.springframework.util.StringUtils;

/**
 * Stops the application at startup when a required environment variable is missing, naming it
 * (never its value). Without this check Spring keeps the unresolved placeholder and fails later
 * with a message that does not say which variable is missing.
 *
 * <p>Runs after the configuration files (including the local {@code .env}) have been loaded. Under
 * the {@code test} profile the database URL comes from {@code TEST_DB_URL} instead of
 * {@code DB_URL}.
 */
public class RequiredVariablesCheck implements EnvironmentPostProcessor, Ordered {

	static final String TEST_PROFILE = "test";

	@Override
	public void postProcessEnvironment(ConfigurableEnvironment environment, SpringApplication application) {
		List<String> required = new ArrayList<>();
		required.add(environment.matchesProfiles(TEST_PROFILE) ? "TEST_DB_URL" : "DB_URL");
		required.add("DB_USER");
		required.add("DB_PASSWORD");

		List<String> missing = required.stream()
			.filter(name -> !StringUtils.hasText(environment.getProperty(name)))
			.toList();

		if (!missing.isEmpty()) {
			throw new IllegalStateException("Faltan variables de entorno obligatorias: " + String.join(", ", missing)
					+ ". En tu equipo, copia .env.example como .env y completa los valores;"
					+ " en el hosting, configúralas en su panel.");
		}
	}

	@Override
	public int getOrder() {
		return Ordered.LOWEST_PRECEDENCE;
	}

}
