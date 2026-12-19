package com.tiendaonline.shared.config;

import static org.assertj.core.api.Assertions.assertThatCode;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import org.junit.jupiter.api.Test;
import org.springframework.boot.SpringApplication;
import org.springframework.mock.env.MockEnvironment;

class RequiredVariablesCheckTest {

	private final RequiredVariablesCheck check = new RequiredVariablesCheck();

	private final SpringApplication application = new SpringApplication();

	@Test
	void passesWhenAllDevelopmentVariablesArePresent() {
		MockEnvironment environment = new MockEnvironment()
			.withProperty("DB_URL", "jdbc:postgresql://localhost:5432/tienda")
			.withProperty("DB_USER", "user")
			.withProperty("DB_PASSWORD", "secret");

		assertThatCode(() -> check.postProcessEnvironment(environment, application)).doesNotThrowAnyException();
	}

	@Test
	void failsNamingTheMissingVariableWithoutShowingValues() {
		MockEnvironment environment = new MockEnvironment()
			.withProperty("DB_USER", "user")
			.withProperty("DB_PASSWORD", "secret");

		assertThatThrownBy(() -> check.postProcessEnvironment(environment, application))
			.isInstanceOf(IllegalStateException.class)
			.hasMessageContaining("DB_URL")
			.hasMessageNotContaining("secret");
	}

	@Test
	void requiresTheTestDatabaseUrlInsteadOfTheDevelopmentOneUnderTheTestProfile() {
		MockEnvironment environment = new MockEnvironment()
			.withProperty("DB_URL", "jdbc:postgresql://localhost:5432/tienda")
			.withProperty("DB_USER", "user")
			.withProperty("DB_PASSWORD", "secret");
		environment.setActiveProfiles("test");

		assertThatThrownBy(() -> check.postProcessEnvironment(environment, application))
			.isInstanceOf(IllegalStateException.class)
			.hasMessageContaining("TEST_DB_URL");
	}

	@Test
	void treatsBlankValuesAsMissing() {
		MockEnvironment environment = new MockEnvironment()
			.withProperty("DB_URL", "jdbc:postgresql://localhost:5432/tienda")
			.withProperty("DB_USER", " ")
			.withProperty("DB_PASSWORD", "secret");

		assertThatThrownBy(() -> check.postProcessEnvironment(environment, application))
			.isInstanceOf(IllegalStateException.class)
			.hasMessageContaining("DB_USER");
	}

}
