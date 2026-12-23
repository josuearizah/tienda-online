package com.tiendaonline.catalog;

import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

@Entity
@Table(name = "categories")
public class Category {

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Long id;

	private String slug;

	private String name;

	@Enumerated(EnumType.STRING)
	private SizeType sizeType;

	private boolean allowsUnisex;

	private int position;

	protected Category() {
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

	public SizeType getSizeType() {
		return sizeType;
	}

	public boolean isAllowsUnisex() {
		return allowsUnisex;
	}

	public int getPosition() {
		return position;
	}

}
