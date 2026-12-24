import { AmiiboProvider } from "./context/AmiiboContext";
import { MotionProvider } from "./context/MotionContext";
import House from "./pages/House";

/** The house is the only page. Any other address gets the 404 of scripts/notFoundPage.ts. */
const App = () => (
	<MotionProvider>
		<AmiiboProvider>
			<House />
		</AmiiboProvider>
	</MotionProvider>
);

export default App;
