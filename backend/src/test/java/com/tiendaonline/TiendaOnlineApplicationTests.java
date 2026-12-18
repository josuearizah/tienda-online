package com.tiendaonline;

import static org.assertj.core.api.Assertions.assertThat;

import java.sql.Connection;
import javax.sql.DataSource;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.context.ActiveProfiles;

/**
 * Starts the whole application with the test profile and checks that it is connected to the
 * test database (never the development one).
 */
@SpringBootTest
@ActiveProfiles("test")
class TiendaOnlineApplicationTests {

	@Autowired
	private DataSource dataSource;

	@Test
	void contextLoadsAgainstTheTestDatabase() throws Exception {
		try (Connection connection = dataSource.getConnection()) {
			assertThat(connection.getCatalog()).isEqualTo("tienda_test");
		}
	}

}
