import { useEffect } from "react";
import { useTranslation } from "react-i18next";
import { uncover } from "../intro";
import { useHead } from "../seo/useHead";
import "@fontsource/dotgothic16/latin.css";
import "../styles/house.css";

/** Shown for any address that is not the house. The host answers these with a real 404 (see scripts/prerender.ts). */
const NotFound = () => {
	const { t } = useTranslation();
	useHead("notFound");
	useEffect(uncover, []);

	return (
		<main className="house">
			<div className="house-cover">
				<h1>{t("seo.notFound.heading")}</h1>
				<p>{t("seo.notFound.description")}</p>
				<a href="/">{t("seo.notFound.back")}</a>
			</div>
		</main>
	);
};

export default NotFound;
