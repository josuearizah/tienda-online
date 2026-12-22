package com.tiendaonline.catalog;

import java.util.Comparator;

/** A size some product offers, with what is needed to order it among the others. */
record SizeOption(SizeType type, int position, String size) {

	/** Letters XS to XL, then waists from smallest to largest, then the single size. */
	static final Comparator<SizeOption> ORDER = Comparator.comparing(SizeOption::type)
			.thenComparingInt(SizeOption::rank);

	/** Waists of men and women count positions separately, so their number decides. */
	private int rank() {
		return type == SizeType.BOTTOM ? Integer.parseInt(size) : position;
	}

}
