package com.tiendaonline.catalog;

import java.time.Instant;
import java.util.ArrayList;
import java.util.Collections;
import java.util.List;

import org.hibernate.annotations.BatchSize;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.OneToMany;
import jakarta.persistence.OrderBy;
import jakarta.persistence.Table;

@Entity
@Table(name = "products")
public class Product {

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Long id;

	private String slug;

	private String name;

	private String description;

	/** Price in COP cents. */
	private long priceCents;

	@ManyToOne(fetch = FetchType.LAZY, optional = false)
	@JoinColumn(name = "category_id")
	private Category category;

	@Enumerated(EnumType.STRING)
	private Section section;

	// Filled by the database default when the row is inserted.
	@Column(insertable = false, updatable = false)
	private Instant createdAt;

	@OneToMany(mappedBy = "product")
	@OrderBy("position")
	@BatchSize(size = 50)
	private List<ProductColor> colors = new ArrayList<>();

	protected Product() {
	}

	public Long getId() {
		return id;
	}

	public String getSlug() {
		return slug;
	}

	public String getName() {
		return name;
	}

	public String getDescription() {
		return description;
	}

	public long getPriceCents() {
		return priceCents;
	}

	public Category getCategory() {
		return category;
	}

	public Section getSection() {
		return section;
	}

	public Instant getCreatedAt() {
		return createdAt;
	}

	public List<ProductColor> getColors() {
		return Collections.unmodifiableList(colors);
	}

}
