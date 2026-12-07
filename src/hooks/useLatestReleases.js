import { useEffect, useState } from "react";
import { fetchReleasesForProducts } from "../lib/githubReleases";

export const useLatestReleases = (baseProducts) => {
  const [liveProducts, setLiveProducts] = useState(baseProducts);

  useEffect(() => {
    const controller = new AbortController();
    let active = true;

    fetchReleasesForProducts(baseProducts, controller.signal).then((hydrated) => {
      if (active) {
        setLiveProducts(hydrated);
      }
    });

    return () => {
      active = false;
      controller.abort();
    };
  }, [baseProducts]);

  return liveProducts;
};
