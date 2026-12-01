import {
  HashRouter as Router,
  Outlet,
  Route,
  Routes,
  useLocation,
} from "react-router-dom";
import { Suspense, lazy, useEffect, useLayoutEffect } from "react";
import { ErrorBoundary } from "react-error-boundary";

import { ErrorFallback, Footer, Navbar } from "./components";
import PageLoader from "./components/PageLoader";
import NotFound from "./pages/NotFound";
import {
  loadAbout,
  loadContact,
  loadHome,
  loadProducts,
  loadProjects,
  preloadSubpages,
} from "./lib/routePreloaders";

const Home = lazy(loadHome);
const About = lazy(loadAbout);
const Projects = lazy(loadProjects);
const Products = lazy(loadProducts);
const Contact = lazy(loadContact);

const ScrollToTop = () => {
  const { pathname } = useLocation();

  useLayoutEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" });
  }, [pathname]);

  return null;
};

const SubpageLayout = () => {
  const { pathname } = useLocation();

  return (
    <div className='min-h-screen flex flex-col justify-between'>
      <div key={pathname} className='page-enter flex-1'>
        <Suspense fallback={<PageLoader />}>
          <Outlet />
        </Suspense>
      </div>
      <Footer />
    </div>
  );
};

const HomeRoute = () => (
  <div className='home-enter'>
    <Suspense fallback={<PageLoader isHome />}>
      <Home />
    </Suspense>
  </div>
);

const App = () => {
  useEffect(() => {
    if ("requestIdleCallback" in window) {
      const id = window.requestIdleCallback(preloadSubpages, { timeout: 1500 });
      return () => window.cancelIdleCallback(id);
    }
    const timer = setTimeout(preloadSubpages, 700);
    return () => clearTimeout(timer);
  }, []);

  return (
    <main className='bg-slate-300/20 relative w-full min-h-screen overflow-x-clip'>
      <ErrorBoundary
        FallbackComponent={ErrorFallback}
        onReset={() => window.location.reload()}
      >
        <Router>
          <ScrollToTop />
          <Navbar />
          <Routes>
            <Route path='/' element={<HomeRoute />} />
            <Route element={<SubpageLayout />}>
              <Route path='/about' element={<About />} />
              <Route path='/projects' element={<Projects />} />
              <Route path='/products' element={<Products />} />
              <Route path='/contact' element={<Contact />} />
              <Route path='*' element={<NotFound />} />
            </Route>
          </Routes>
        </Router>
      </ErrorBoundary>
    </main>
  );
};

export default App;
