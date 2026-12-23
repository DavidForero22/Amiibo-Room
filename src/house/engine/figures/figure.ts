/** What the 3D needs to know about a collected figure. */
export interface Figure {
	id: string;
	name: string;
	/** Who it is, whatever it wears. */
	character: string;
	series: string;
	image: string;
	isFavorite?: boolean;
}
