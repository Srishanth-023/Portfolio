export const loadHome = () => import("../pages/Home");
export const loadAbout = () => import("../pages/About");
export const loadProjects = () => import("../pages/Projects");
export const loadProducts = () => import("../pages/Products");
export const loadContact = () => import("../pages/Contact");

export const preloadSubpages = () => {
  loadAbout();
  loadProjects();
  loadProducts();
  loadContact();
};
