package com.tiendaonline.health;

/**
 * Checks that the database answers. Completes normally when it does; throws when it fails or takes
 * too long. Kept as an interface so the health logic can be tested without a database.
 */
@FunctionalInterface
public interface DatabaseProbe {

	void check();

}
