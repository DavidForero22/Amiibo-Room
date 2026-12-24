import { AmiiboProvider } from "./context/AmiiboContext";
import { MotionProvider } from "./context/MotionContext";
import CrashScreen from "./pages/Crashed";
import House from "./pages/House";

/** The house is the only page. Any other address gets the 404 of scripts/notFoundPage.ts. */
const App = () => (
	<CrashScreen>
		<MotionProvider>
			<AmiiboProvider>
				<House />
			</AmiiboProvider>
		</MotionProvider>
	</CrashScreen>
);

export default App;
