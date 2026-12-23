import type { ComponentProps } from "react";

interface Props extends ComponentProps<"button"> {
	/** It is held down, and its box follows `--progress` from 0 to 1 instead of the pointer. */
	isHold?: boolean;
}

/** The parcel of the doorstep on a button: it falls into place, hops while it waits and opens under the pointer. */
const ParcelButton: React.FC<Props> = ({ isHold, children, ...button }) => (
	<button {...button} type="button" className="house-parcel" data-hold={isHold || undefined}>
		<span className="house-parcel-plate">
			<svg viewBox="0 0 124 104" aria-hidden="true">
				<defs>
					<radialGradient id="house-parcel-light">
						<stop stopColor="#fffbe0" />
						<stop offset=".45" stopColor="#ffd45e" stopOpacity=".75" />
						<stop offset="1" stopColor="#ffb046" stopOpacity="0" />
					</radialGradient>
				</defs>
				<ellipse className="house-parcel-light" cx="62" cy="30" rx="62" ry="54" fill="url(#house-parcel-light)" />
				<path d="M8 32 22 14h80l14 18z" fill="#8a4c1b" />
				<path d="M8 32h108v64a6 6 0 0 1-6 6H14a6 6 0 0 1-6-6z" fill="#dc9048" />
				<path d="M8 32h108v7H8z" fill="#b96f2c" />
				<path className="house-parcel-flap" d="M8 32 22 13h40v19z" fill="#f2b574" />
				<path className="house-parcel-flap" data-side="right" d="M116 32 102 13H62v19z" fill="#eba85f" />
				<path className="house-parcel-tape" d="M52 13h20l2 19H50z" fill="#249270" />
				<path d="M50 32h24v24l-4-4-4 4-4-4-4 4-4-4-4 4z" fill="#1b7a5b" />
				<path d="M76 60h32v28H76z" fill="#fffaf0" />
				<path d="M81 66h22M81 72h15" stroke="#bb9999" strokeWidth="3" />
				<path d="M82 78v6M86 78v6M91 78v6M94 78v6M100 78v6" stroke="#2a1303" strokeWidth="2.4" />
			</svg>
			{children}
		</span>
	</button>
);

export default ParcelButton;
