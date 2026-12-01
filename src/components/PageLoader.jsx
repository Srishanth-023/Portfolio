const PageLoader = ({ isHome = false }) => {
  return (
    <div
      className={`relative flex items-center justify-center ${
        isHome
          ? "w-full h-screen bg-gradient-to-b from-[#8cc8f8] via-[#bde1fc] to-[#e6f3ff]"
          : "w-full min-h-[calc(100vh-80px)]"
      }`}
    >
      <div className='fixed top-0 left-0 right-0 h-[3px] bg-white/10 z-[9999] pointer-events-none'>
        <div className='absolute top-0 left-0 h-full w-full bg-blue-500 origin-left animate-[load-indeterminate_1.5s_infinite_ease-in-out]' />
      </div>
      <div className='w-9 h-9 rounded-full border-2 border-blue-500/20 border-t-blue-500 animate-spin' />
    </div>
  );
};

export default PageLoader;
