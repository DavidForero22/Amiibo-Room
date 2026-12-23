import { useTranslation } from "react-i18next";

/** The service asks for this link wherever its data shows, windows included. */
const WeatherCredit: React.FC = () => {
	const { t } = useTranslation();
	return (
		<a className="house-weather-credit" href="https://open-meteo.com/" target="_blank" rel="noreferrer">
			{t("house.weather.credit")}
		</a>
	);
};

export default WeatherCredit;
