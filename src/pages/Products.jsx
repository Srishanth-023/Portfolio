import { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";

import { CTA } from "../components";
import { products } from "../constants";
import { arrow } from "../assets/icons";

const THEME_HEADER_TINTS = {
  "btn-back-blue": "from-sky-100/75 via-blue-50/55 to-transparent",
  "btn-back-green": "from-teal-100/70 via-cyan-50/50 to-transparent",
  "btn-back-pink": "from-purple-100/70 via-pink-50/50 to-transparent",
  "btn-back-red": "from-orange-100/70 via-rose-50/50 to-transparent",
  "btn-back-yellow": "from-amber-100/70 via-yellow-50/50 to-transparent",
  "btn-back-black": "from-slate-200/70 via-slate-100/50 to-transparent",
};

const DownloadIcon = () => (
  <svg
    className='w-3.5 h-3.5 shrink-0'
    fill='none'
    stroke='currentColor'
    viewBox='0 0 24 24'
    aria-hidden='true'
  >
    <path
      strokeLinecap='round'
      strokeLinejoin='round'
      strokeWidth='2.2'
      d='M4 16v2a2 2 0 002 2h12a2 2 0 002-2v-2M7 10l5 5m0 0l5-5m-5 5V3'
    />
  </svg>
);

const ProductCard = ({ product }) => {
  const [selectedBuildIdx, setSelectedBuildIdx] = useState(0);
  const [showSpecs, setShowSpecs] = useState(false);
  const [downloadState, setDownloadState] = useState("idle");
  const timersRef = useRef([]);

  useEffect(() => {
    return () => {
      timersRef.current.forEach(clearTimeout);
    };
  }, []);

  const selectedBuild = product.downloads[selectedBuildIdx] || product.downloads[0];
  const headerTint = THEME_HEADER_TINTS[product.theme] || THEME_HEADER_TINTS["btn-back-blue"];

  const selectBuild = (idx) => {
    setSelectedBuildIdx(idx);
    setDownloadState("idle");
  };

  const triggerDownload = () => {
    if (downloadState !== "idle") return;

    timersRef.current.forEach(clearTimeout);
    timersRef.current = [];

    if (selectedBuild?.url) {
      setDownloadState("preparing");
      const link = document.createElement("a");
      link.href = selectedBuild.url;
      link.target = "_blank";
      link.rel = "noopener noreferrer";
      link.download = "";
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);

      timersRef.current.push(
        setTimeout(() => setDownloadState("ready"), 450),
        setTimeout(() => setDownloadState("idle"), 2400)
      );
      return;
    }

    setDownloadState("preparing");
    timersRef.current.push(
      setTimeout(() => setDownloadState("placeholder"), 500),
      setTimeout(() => setDownloadState("idle"), 2400)
    );
  };

  const getDownloadLabel = () => {
    if (downloadState === "preparing") return "Loading...";
    if (downloadState === "ready") return "Started!";
    if (downloadState === "placeholder") return "Link Soon";
    return `Get ${selectedBuild.format}`;
  };

  return (
    <article className='product-card w-full sm:w-[340px] flex flex-col justify-between overflow-hidden'>
      <div>
        <div className={`bg-gradient-to-r ${headerTint} px-5 py-3 flex items-center justify-between border-b border-slate-100`}>
          <span className='inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600'>
            <span className='w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse' />
            <span>{product.status}</span>
            <span className='text-slate-300'>•</span>
            <span className='text-slate-500'>{product.version}</span>
            <span className='text-slate-300'>•</span>
            <span className='text-blue-600'>{selectedBuild.size}</span>
          </span>

          <button
            type='button'
            onClick={() => setShowSpecs((prev) => !prev)}
            className='text-xs font-medium text-slate-600 hover:text-blue-600 px-2.5 py-0.5 rounded-full bg-white/90 border border-slate-200 transition-colors cursor-pointer'
          >
            {showSpecs ? "Overview" : "Specs"}
          </button>
        </div>

        <div className='p-5 pb-3'>
          <div className='flex items-center gap-3.5'>
            <div className='block-container w-11 h-11 shrink-0'>
              <div className={`btn-back rounded-xl ${product.theme}`} />
              <div className='btn-front rounded-xl border border-white/70 bg-white/50 flex justify-center items-center'>
                <img
                  src={product.iconUrl}
                  alt={product.name}
                  className='w-[64%] h-[64%] object-contain'
                />
              </div>
            </div>

            <div className='min-w-0'>
              <h4 className='text-lg font-poppins font-semibold text-slate-900 truncate'>
                {product.name}
              </h4>
              <p className='text-xs font-medium text-blue-600'>{product.tagline}</p>
            </div>
          </div>

          {showSpecs ? (
            <div className='mt-3 space-y-1.5 text-xs'>
              {product.highlights.map((item, idx) => (
                <div key={`${product.id}-spec-${idx}`} className='flex items-start gap-2 text-slate-600'>
                  <span className='mt-1 w-1.5 h-1.5 rounded-full bg-blue-500 shrink-0' />
                  <span>{item}</span>
                </div>
              ))}
              <p className='pt-1 font-medium text-slate-700'>
                Req: {product.requirements}
              </p>
            </div>
          ) : (
            <p className='mt-3 text-sm leading-relaxed text-slate-500'>
              {product.description}
            </p>
          )}
        </div>
      </div>

      <div className='px-5 pb-5 pt-3 flex items-center justify-between gap-2 border-t border-slate-100'>
        <div className='flex items-center gap-1 bg-slate-100 p-1 rounded-xl'>
          {product.downloads.map((build, idx) => {
            const active = idx === selectedBuildIdx;
            return (
              <button
                key={`${product.id}-${build.platform}`}
                type='button'
                onClick={() => selectBuild(idx)}
                aria-pressed={active}
                className={`px-2 py-1 rounded-lg text-[11px] font-semibold transition-all cursor-pointer ${
                  active ? "bg-white text-slate-900 shadow-sm" : "text-slate-500 hover:text-slate-700"
                }`}
              >
                {build.platform}
              </button>
            );
          })}
        </div>

        <div className='flex items-center gap-2'>
          <button
            type='button'
            onClick={triggerDownload}
            className='inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#00c6ff] to-[#0072ff] text-white font-poppins font-semibold text-xs py-2 px-3.5 shadow-sm hover:brightness-105 active:scale-[0.98] transition-all cursor-pointer whitespace-nowrap'
            title={`Download ${selectedBuild.platform} (${selectedBuild.size})`}
          >
            {downloadState === "idle" && <DownloadIcon />}
            <span>{getDownloadLabel()}</span>
          </button>

          <Link
            to={product.repoUrl}
            target='_blank'
            rel='noopener noreferrer'
            aria-label={`View source for ${product.name}`}
            className='w-8 h-8 rounded-xl border border-slate-200 bg-white flex items-center justify-center hover:border-blue-300 transition-colors shrink-0'
          >
            <img src={arrow} alt='arrow' className='w-3.5 h-3.5 object-contain' />
          </Link>
        </div>
      </div>
    </article>
  );
};

const Products = () => {
  const [activeCategory, setActiveCategory] = useState("All");

  const categories = useMemo(
    () => ["All", ...new Set(products.map((item) => item.category))],
    []
  );

  const visibleProducts = useMemo(() => {
    if (activeCategory === "All") return products;
    return products.filter((item) => item.category === activeCategory);
  }, [activeCategory]);

  return (
    <section className='max-container'>
      <h1 className='head-text'>
        My{" "}
        <span className='blue-gradient_text drop-shadow font-semibold'>
          Products
        </span>
      </h1>

      <p className='text-slate-500 mt-2 leading-relaxed max-w-3xl'>
        Stuff I&apos;ve built that&apos;s actively in use and ready to download. Pick your platform build on any card to grab a release, or toggle Specs to preview what&apos;s inside.
      </p>

      <div className='mt-8 flex flex-wrap items-center gap-3'>
        {categories.map((category) => {
          const isActive = activeCategory === category;
          return (
            <button
              key={category}
              type='button'
              onClick={() => setActiveCategory(category)}
              aria-pressed={isActive}
              className={`px-4 py-1.5 rounded-full text-sm font-poppins font-medium transition-all cursor-pointer border ${
                isActive
                  ? "bg-gradient-to-r from-[#00c6ff] to-[#0072ff] text-white border-transparent shadow-sm"
                  : "bg-white/90 text-slate-600 border-slate-200 hover:border-blue-400 hover:text-blue-600"
              }`}
            >
              {category}
            </button>
          );
        })}
      </div>

      <div className='flex flex-wrap gap-8 my-14'>
        {visibleProducts.map((product) => (
          <ProductCard key={product.id} product={product} />
        ))}
      </div>

      <hr className='border-slate-200' />

      <CTA />
    </section>
  );
};

export default Products;
