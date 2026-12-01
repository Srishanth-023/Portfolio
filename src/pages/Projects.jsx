import { Link } from "react-router-dom";

import { CTA } from "../components";
import { personalInfo, projects, seeMorePortalIcon } from "../constants";
import { arrow } from "../assets/icons";

const Projects = () => {
  return (
    <section className='max-container'>
      <h1 className='head-text'>
        My{" "}
        <span className='blue-gradient_text drop-shadow font-semibold'>
          Projects
        </span>
      </h1>

      <p className='text-slate-500 mt-2 leading-relaxed'>
        I've embarked on numerous projects throughout the years, but these are
        the ones I hold closest to my heart. Many of them are open-source, so if
        you come across something that piques your interest, feel free to
        explore the codebase and contribute your ideas for further enhancements.
        Your collaboration is highly valued!
      </p>

      <div className='flex flex-wrap my-20 gap-16'>
        {projects.map((project) => (
          <div className='lg:w-[400px] w-full' key={project.name}>
            <div className='block-container w-14 h-14'>
              <div className={`btn-back rounded-2xl ${project.theme}`} />
              <div className='btn-front rounded-2xl border border-white/70 bg-white/45 shadow-[0_8px_20px_-6px_rgba(15,23,42,0.18)] flex justify-center items-center'>
                <img
                  src={project.iconUrl}
                  alt={project.name}
                  className='w-[64%] h-[64%] object-contain drop-shadow-sm'
                />
              </div>
            </div>

            <div className='mt-5 flex flex-col'>
              <h4 className='text-2xl font-poppins font-semibold'>
                {project.name}
              </h4>
              <p className='mt-2 text-slate-500'>{project.description}</p>
              <div className='mt-5 flex items-center gap-2 font-poppins'>
                <Link
                  to={project.link}
                  target='_blank'
                  rel='noopener noreferrer'
                  className='font-semibold text-blue-600'
                >
                  {project.link.includes('github.com') ? 'GitHub' : 'Visit'}
                </Link>
                <img
                  src={arrow}
                  alt='arrow'
                  className='w-4 h-4 object-contain'
                />
              </div>
            </div>
          </div>
        ))}

        <div className='lg:w-[400px] w-full rounded-2xl border-2 border-dashed border-blue-300/90 bg-gradient-to-br from-white/80 via-blue-50/50 to-sky-100/40 p-6 flex flex-col justify-between shadow-sm transition-all duration-300 hover:border-blue-500 hover:shadow-md'>
          <div>
            <div className='block-container w-14 h-14'>
              <div className='btn-back rounded-2xl btn-back-blue' />
              <div className='btn-front rounded-2xl border border-white/70 bg-white/45 shadow-[0_8px_20px_-6px_rgba(15,23,42,0.18)] flex justify-center items-center'>
                <img
                  src={seeMorePortalIcon}
                  alt='See More on GitHub'
                  className='w-[64%] h-[64%] object-contain drop-shadow-sm'
                />
              </div>
            </div>

            <div className='mt-5 flex flex-col'>
              <h4 className='text-2xl font-poppins font-semibold text-slate-900'>
                See More
              </h4>
              <p className='mt-2 text-slate-500'>
                Explore more of my open-source repositories, AI prototypes, hackathon builds, and developer experiments on GitHub. Visit my profile to browse all public projects and ongoing work.
              </p>
            </div>
          </div>

          <div className='mt-5 flex items-center gap-2 font-poppins'>
            <Link
              to={personalInfo.github}
              target='_blank'
              rel='noopener noreferrer'
              className='font-semibold text-blue-600'
            >
              GitHub
            </Link>
            <img
              src={arrow}
              alt='arrow'
              className='w-4 h-4 object-contain'
            />
          </div>
        </div>
      </div>

      <hr className='border-slate-200' />

      <CTA />
    </section>
  );
};

export default Projects;
