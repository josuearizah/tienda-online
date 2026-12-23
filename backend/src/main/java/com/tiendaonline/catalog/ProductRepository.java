package com.tiendaonline.catalog;

import java.util.Collection;
import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.data.jpa.repository.Query;

public interface ProductRepository extends JpaRepository<Product, Long>, JpaSpecificationExecutor<Product> {

	Optional<Product> findBySlug(String slug);

	/** The newest products of the whole store; the id breaks ties, as in the listings. */
	List<Product> findTop8ByOrderByCreatedAtDescIdDesc();

	/* Filter values that exist in the catalog; the others are ignored. */

	@Query("select c.slug from Category c where c.slug in :values")
	List<String> knownCategories(Collection<String> values);

	@Query("select c.slug from Color c where c.slug in :values")
	List<String> knownColors(Collection<String> values);

	@Query("select distinct v.size from Variant v where v.size in :values")
	List<String> knownSizes(Collection<String> values);

	/* Options offered by the filters: what those products have. */

	@Query("select distinct c from Product p join p.category c where p.id in :ids order by c.position")
	List<Category> categoriesOf(Collection<Long> ids);

	@Query("select distinct c from Variant v join v.productColor pc join pc.color c join pc.product p "
			+ "where p.id in :ids order by c.name")
	List<Color> colorsOf(Collection<Long> ids);

	@Query("select distinct new com.tiendaonline.catalog.SizeOption(c.sizeType, v.sizePosition, v.size) "
			+ "from Variant v join v.productColor pc join pc.product p join p.category c where p.id in :ids")
	List<SizeOption> sizesOf(Collection<Long> ids);

}
