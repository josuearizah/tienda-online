package com.tiendaonline.catalog;

import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;

/** A size of a product color, with its stock. */
@Entity
@Table(name = "variants")
public class Variant {

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Long id;

	@ManyToOne(fetch = FetchType.LAZY, optional = false)
	@JoinColumn(name = "product_color_id")
	private ProductColor productColor;

	private String size;

	private int sizePosition;

	private int stock;

	protected Variant() {
	}

	public Long getId() {
		return id;
	}

	public String getSize() {
		return size;
	}

	/** The public store only tells whether there is stock, never how many units. */
	public boolean isAvailable() {
		return stock > 0;
	}

}
