import { lazy, Suspense } from "react";
import { createBrowserRouter, RouterProvider, Outlet } from "react-router-dom";
import { AmiiboProvider } from "./context/AmiiboContext";
import { ThemeProvider } from "./context/ThemeContext";
import { MotionProvider } from "./context/MotionContext";
import { FilterProvider } from "./context/FilterContext";
import BaseLayout from "./layouts/BaseLayout";
import Home from "./pages/Collection";
import Unlock from "./pages/Unlock";
import NotFound from "./pages/NotFound";
import { uncover } from "./intro";
import { ToastProvider } from "./context/ToastContext";

/* The 3D house weighs far more than the rest of the site: download it only on its route */
const House = lazy(() =>
    import("./pages/House").catch((error: unknown) => {
        // Whatever says so has to be seen
        uncover();
        throw error;
    })
);

/**
 * Routing configuration. A data router, so links marked `viewTransition`
 * animate between pages (the room glides, the gift fades in and out).
 */
const router = createBrowserRouter([
    /* The 3D house, in progress: full screen, without the page chrome, and not linked yet */
    {
        path: "/house",
        element: (
            <Suspense fallback={null}>
                <House />
            </Suspense>
        ),
    },
    {
        element: (
            <BaseLayout>
                <Outlet />
            </BaseLayout>
        ),
        children: [
            /* Main Collection Page */
            { path: "/", element: <Home /> },

            /* Unlock/Gacha Page */
            { path: "/unlock", element: <Unlock /> },

            /* Anything else */
            { path: "*", element: <NotFound /> },
        ],
    },
]);

/**
 * Root component of the application.
 * * * Responsibilities:
 * 1. Composes all Global Context Providers (Theme, Data, Filters, Toasts).
 * 2. Provides the router, whose layout route applies the BaseLayout structure.
 */
function App() {
    return (
        /* Global State Providers */
        <ThemeProvider>
            <MotionProvider>
                <AmiiboProvider>
                    <FilterProvider>
                        <ToastProvider>
                            <RouterProvider router={router} />
                        </ToastProvider>
                    </FilterProvider>
                </AmiiboProvider>
            </MotionProvider>
        </ThemeProvider>
    );
}

export default App;
