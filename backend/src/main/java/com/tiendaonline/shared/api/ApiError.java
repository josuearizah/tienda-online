package com.tiendaonline.shared.api;

/**
 * Error body shared by every endpoint: a stable code in English that clients decide on, and a
 * message in Spanish for people (AGENTS.md).
 */
public record ApiError(String code, String message) {
}
