-- Public catalog (spec 002). See specs/002-public-catalog/data-model.md.

-- Accent-insensitive search. Trusted extension: the database owner can create it.
CREATE EXTENSION IF NOT EXISTS unaccent;

CREATE TABLE categories (
    id            bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    slug          text    NOT NULL UNIQUE,
    name          text    NOT NULL,
    size_type     text    NOT NULL CHECK (size_type IN ('LETTER', 'BOTTOM', 'ONE_SIZE')),
    allows_unisex boolean NOT NULL,
    position      integer NOT NULL
);

CREATE TABLE products (
    id          bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    slug        text        NOT NULL UNIQUE,
    name        text        NOT NULL,
    description text        NOT NULL,
    price_cents bigint      NOT NULL CHECK (price_cents > 0),
    category_id bigint      NOT NULL REFERENCES categories (id),
    section     text        NOT NULL CHECK (section IN ('MEN', 'WOMEN', 'UNISEX')),
    created_at  timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE colors (
    id   bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    slug text NOT NULL UNIQUE,
    name text NOT NULL
);

CREATE TABLE product_colors (
    id         bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    product_id bigint  NOT NULL REFERENCES products (id),
    color_id   bigint  NOT NULL REFERENCES colors (id),
    image_path text    NOT NULL CHECK (btrim(image_path) <> ''),
    position   integer NOT NULL,
    UNIQUE (product_id, color_id)
);

CREATE TABLE variants (
    id               bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    product_color_id bigint  NOT NULL REFERENCES product_colors (id),
    size             text    NOT NULL,
    size_position    integer NOT NULL,
    stock            integer NOT NULL CHECK (stock >= 0),
    UNIQUE (product_color_id, size)
);
