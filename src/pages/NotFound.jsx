import { useEffect, useRef } from "react";
import { Link } from "react-router-dom";

export default function NotFound() {
  const heading = useRef(null);

  useEffect(() => {
    const previousTitle = document.title;
    document.title = "Page not found | Srishanth";
    heading.current?.focus({ preventScroll: true });
    return () => {
      document.title = previousTitle;
    };
  }, []);

  return (
    <section className='max-container grid place-items-center' aria-labelledby='not-found-title'>
      <div className='w-full max-w-lg rounded-3xl border border-slate-200 bg-white px-6 py-12 text-center shadow-sm sm:px-12'>
        <p className='mb-3 font-poppins text-sm font-semibold text-blue-700'>404</p>
        <h1 id='not-found-title' ref={heading} tabIndex={-1} className='head-text text-slate-900 focus:outline-none'>
          Page not found
        </h1>
        <p className='mx-auto mt-4 max-w-xs leading-relaxed text-slate-600'>
          The page you were looking for may have moved or the link may be out of date.
        </p>
        <div className='mt-8 flex flex-wrap justify-center gap-3'>
          <Link to='/' className='inline-flex min-h-[44px] items-center rounded-lg bg-blue-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-800 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700'>
            Back to home
          </Link>
          <Link to='/projects' className='inline-flex min-h-[44px] items-center rounded-lg border border-slate-300 px-4 py-2.5 text-sm font-semibold text-blue-700 hover:bg-blue-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700'>
            Browse projects
          </Link>
        </div>
      </div>
    </section>
  );
}
