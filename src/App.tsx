import { AmiiboProvider } from "./context/AmiiboContext";
import { MotionProvider } from "./context/MotionContext";
import House from "./pages/House";
import NotFound from "./pages/NotFound";

/** The house is the only page. Its old addresses are redirected in vercel.json. */
const App = () => (
	<MotionProvider>
		<AmiiboProvider>{window.location.pathname === "/" ? <House /> : <NotFound />}</AmiiboProvider>
	</MotionProvider>
);

export default App;
