package com.tiendaonline.catalog;

import java.util.ArrayList;
import java.util.Collections;
import java.util.List;

import org.hibernate.annotations.BatchSize;

import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.OneToMany;
import jakarta.persistence.OrderBy;
import jakarta.persistence.Table;

/** One color of a product, with its photo and the sizes offered in that color. */
@Entity
@Table(name = "product_colors")
public class ProductColor {

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Long id;

	@ManyToOne(fetch = FetchType.LAZY, optional = false)
	@JoinColumn(name = "product_id")
	private Product product;

	@ManyToOne(fetch = FetchType.LAZY, optional = false)
	@JoinColumn(name = "color_id")
	private Color color;

	private String imagePath;

	private int position;

	@OneToMany(mappedBy = "productColor")
	@OrderBy("sizePosition")
	@BatchSize(size = 50)
	private List<Variant> variants = new ArrayList<>();

	protected ProductColor() {
	}

	public Long getId() {
		return id;
	}

	public Color getColor() {
		return color;
	}

	public String getImagePath() {
		return imagePath;
	}

	public int getPosition() {
		return position;
	}

	public List<Variant> getVariants() {
		return Collections.unmodifiableList(variants);
	}

}
