package com.tiendaonline.health;

/** Body of a healthy response: {@code {"status":"UP"}}. */
record HealthResponse(String status) {

	static final HealthResponse UP = new HealthResponse("UP");

}
