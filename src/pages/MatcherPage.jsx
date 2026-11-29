
import React from 'react';

export default function MatcherPage({
  profile,
  setProfile,
  handleQuizSubmit,
  isMatchLoading,
  matchResult,
}) {
  const updateProfile = (field, value) => {
    setProfile({ ...profile, [field]: value });
  };

  const scrollToMatcher = () => {
    document.getElementById('matcher-assessment')?.scrollIntoView({
      behavior: 'smooth',
    });
  };

  const fields = [
    {
      name: 'housing',
      label: '01 / Living Environment',
      value: profile.housing,
      options: [
        'Apartment',
        'Townhouse',
        'Suburban House (Fenced)',
      ],
    },
    {
      name: 'workHours',
      label: '02 / Daily Availability',
      value: profile.workHours,
      options: [
        'Remote (0-2 hours away)',
        'Part Time (3-5 hours away)',
        'Full Time Office (6-9 hours away)',
      ],
    },
    {
      name: 'activityLevel',
      label: '03 / Activity Preference',
      value: profile.activityLevel,
      options: [
        'Low energy / Cuddling',
        'Moderate walks',
        'High intensity runs/hikes',
      ],
    },
    {
      name: 'hasChildren',
      label: '04 / Children at Home',
      value: profile.hasChildren,
      options: [
        'No',
        'Yes (Under 10 years old)',
      ],
    },
    {
      name: 'experience',
      label: '05 / Pet Experience',
      value: profile.experience,
      options: [
        'Beginner (First-time owner)',
        'Intermediate (Had a family pet)',
        'Expert (Experienced trainer)',
      ],
    },
  ];

  const heroAnimals = [
    {
      name: 'Dog',
      image:
        'https://images.unsplash.com/photo-1552053831-71594a27632d?auto=format&fit=crop&w=700&q=85',
    },
    {
      name: 'Cat',
      image:
        'https://images.unsplash.com/photo-1573865526739-10659fec78a5?auto=format&fit=crop&w=700&q=85',
    },
    {
      name: 'Rabbit',
      image:
        'https://images.unsplash.com/photo-1585110396000-c9ffd4e4b308?auto=format&fit=crop&w=700&q=85',
    },
  ];

  return (
    <main className="w-full min-h-screen overflow-hidden bg-[#FFF8EA] text-[#082F40]">

      {/* ANIMATIONS */}
      <style>{`
        @keyframes riseIn {
          from {
            opacity: 0;
            transform: translateY(28px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        @keyframes softZoom {
          from {
            opacity: 0;
            transform: scale(1.04);
          }
          to {
            opacity: 1;
            transform: scale(1);
          }
        }

        .animate-rise {
          animation: riseIn .75s ease-out both;
        }

        .animate-rise-delay {
          animation: riseIn .75s .15s ease-out both;
        }

        .animate-rise-late {
          animation: riseIn .75s .3s ease-out both;
        }

        .animate-zoom {
          animation: softZoom 1s ease-out both;
        }

        @media (prefers-reduced-motion: reduce) {
          .animate-rise,
          .animate-rise-delay,
          .animate-rise-late,
          .animate-zoom {
            animation: none !important;
            transition: none !important;
          }
        }
      `}</style>

      {/* HERO SECTION - TRANSFERRED FROM ADOPTION PAGE */}
      <section className="relative bg-[#F39200] px-4 pb-0 pt-5 sm:px-7 sm:pt-8 lg:px-10 lg:pt-10">

        <div className="relative mx-auto max-w-[1500px] overflow-hidden rounded-t-[30px] bg-[#FFF8EA] sm:rounded-t-[42px]">

          <div className="relative grid min-h-[570px] items-center gap-6 px-6 py-12 sm:px-12 lg:grid-cols-[.9fr_1.1fr] lg:px-16 lg:py-16">

            {/* HERO TEXT */}
            <div className="relative z-10">

              <div className="animate-rise inline-flex items-center gap-2 rounded-full bg-[#FCE8C5] px-4 py-2 text-xs font-extrabold uppercase tracking-wider text-[#A85B00]">
                <span className="h-2 w-2 rounded-full bg-[#F39200]" />
                A better world for every paw
              </div>

              <h1 className="animate-rise-delay mt-8 max-w-xl text-5xl font-black leading-[1.08] tracking-tight text-[#082F40] sm:text-6xl xl:text-[76px]">
                Love is
                <br />
                waiting to
                <br />
                <span className="relative inline-block text-[#F39200]">
                  be found.
                  <span className="absolute -bottom-1 left-0 h-2 w-full rounded-full bg-[#F39200]/20" />
                </span>
              </h1>

              <p className="animate-rise-late mt-6 max-w-md text-sm leading-7 text-[#607176] sm:text-base">
                Behind every little face is a story waiting for a happy
                ending. Find a companion, give them a home and create a
                bond that lasts forever.
              </p>

              <div className="animate-rise-late mt-8 flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={scrollToMatcher}
                  className="rounded-full bg-[#082F40] px-7 py-4 text-sm font-bold text-white shadow-lg transition duration-300 hover:-translate-y-1 hover:bg-[#124C60]"
                >
                  Find your companion →
                </button>

                <a
                  href="/report-animal"
                  className="rounded-full border-2 border-[#082F40]/20 px-7 py-4 text-sm font-bold text-[#082F40] transition duration-300 hover:-translate-y-1 hover:border-[#F39200] hover:bg-[#FCE8C5]"
                >
                  Report an animal
                </a>
              </div>

              <div className="animate-rise-late mt-10 flex items-center gap-3">
                <div className="flex -space-x-3">
                  {heroAnimals.map((animal) => (
                    <img
                      key={animal.name}
                      src={animal.image}
                      alt=""
                      className="h-10 w-10 rounded-full border-[3px] border-[#FFF8EA] object-cover"
                    />
                  ))}
                </div>

                <p className="text-xs font-semibold text-[#718084]">
                  Every life deserves a loving home.
                </p>
              </div>
            </div>

            {/* ANIMAL COLLAGE */}
            <div className="relative mx-auto mt-5 h-[390px] w-full max-w-[620px] animate-zoom sm:h-[490px] lg:mt-0">

              <div className="absolute right-[12%] top-[4%] h-[250px] w-[250px] rounded-full bg-[#F7DDAE] sm:h-[330px] sm:w-[330px]" />

              <div className="absolute right-[8%] top-[15%] h-14 w-14 rounded-full border-[9px] border-[#F39200]/30" />

              <div className="absolute left-[7%] top-[28%] text-4xl font-black text-[#F39200]">
                ✳
              </div>

              <div className="absolute right-[5%] top-[65%] text-3xl font-black text-[#F39200]">
                ✦
              </div>

              {/* DOG */}
              <div className="absolute bottom-[3%] right-[2%] z-20 h-[260px] w-[52%] overflow-hidden rounded-[45%_45%_25%_25%] border-[7px] border-[#FFF8EA] bg-[#E8C89E] shadow-xl sm:h-[340px]">
                <img
                  src={heroAnimals[0].image}
                  alt="Dog looking for a loving home"
                  className="h-full w-full object-cover"
                />
              </div>

              {/* CAT */}
              <div className="absolute left-[28%] top-[9%] z-10 h-[240px] w-[42%] overflow-hidden rounded-[45%_45%_25%_25%] border-[7px] border-[#FFF8EA] bg-[#D8D5CC] shadow-xl sm:h-[300px]">
                <img
                  src={heroAnimals[1].image}
                  alt="Cat looking for a loving home"
                  className="h-full w-full object-cover"
                />
              </div>

              {/* RABBIT */}
              <div className="absolute bottom-[1%] left-[1%] z-30 h-[145px] w-[35%] overflow-hidden rounded-[45%] border-[6px] border-[#FFF8EA] bg-[#E8D5BD] shadow-xl sm:h-[190px]">
                <img
                  src={heroAnimals[2].image}
                  alt="Rabbit looking for a loving home"
                  className="h-full w-full object-cover"
                />
              </div>

              <div className="absolute bottom-0 left-[38%] z-40 rounded-2xl bg-[#082F40] px-5 py-3 text-white shadow-xl">
                <p className="text-[10px] font-bold uppercase tracking-widest text-[#F8B84B]">
                  A new beginning
                </p>
                <p className="mt-1 text-sm font-extrabold">
                  Starts with love.
                </p>
              </div>
            </div>
          </div>

          {/* ORANGE PROMO STRIP */}
          <div className="mx-5 mb-7 grid items-center gap-5 rounded-2xl bg-[#F39200] px-6 py-6 sm:mx-10 sm:grid-cols-[auto_1fr_auto] sm:px-9">

            <div className="hidden h-16 w-24 items-center justify-center rounded-xl bg-[#FFF8EA]/30 text-3xl font-black text-[#082F40] sm:flex">
              PAWS
            </div>

            <div>
              <p className="text-xs font-bold uppercase tracking-widest text-[#FFF1D8]">
                A little kindness goes a long way
              </p>

              <h2 className="mt-1 text-xl font-black text-[#082F40] sm:text-2xl">
                Every rescued life is a story worth saving.
              </h2>
            </div>

            <a
              href="/report-animal"
              className="inline-flex items-center justify-center rounded-full bg-[#FFF8EA] px-6 py-3 text-sm font-bold text-[#082F40] transition hover:-translate-y-1 hover:bg-white"
            >
              Help an animal →
            </a>
          </div>

          {/* HERO BOTTOM INTRO */}
          <div className="px-6 pb-8 sm:px-10">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#A85B00]">
              A thoughtful match makes all the difference
            </p>

            <h2 className="mt-2 text-3xl font-black text-[#082F40]">
              Find the companion who fits your life.
            </h2>
          </div>
        </div>

        {/* NAVY BASE */}
        <div className="relative mx-auto h-20 max-w-[1500px] bg-[#082F40] sm:h-24">
          <div className="absolute -top-5 left-1/2 h-10 w-10 -translate-x-1/2 rotate-45 rounded-md bg-[#082F40]" />
        </div>
      </section>

      {/* PURPOSE STRIP */}
      <section className="bg-[#082F40] px-5 py-9 text-white sm:px-8 xl:px-16 2xl:px-24">
        <div className="mx-auto grid max-w-[1800px] gap-7 sm:grid-cols-3">

          <div>
            <p className="text-[#F8B84B] text-xs font-bold tracking-widest uppercase">
              01 — Discover
            </p>
            <h3 className="mt-2 text-lg font-bold">
              Find your companion
            </h3>
            <p className="mt-1 text-sm text-white/65">
              Explore pets waiting for adoption or rehoming.
            </p>
          </div>

          <div>
            <p className="text-[#F8B84B] text-xs font-bold tracking-widest uppercase">
              02 — Match
            </p>
            <h3 className="mt-2 text-lg font-bold">
              Choose thoughtfully
            </h3>
            <p className="mt-1 text-sm text-white/65">
              Use AI-powered matching to explore suitable companions.
            </p>
          </div>

          <div>
            <p className="text-[#F8B84B] text-xs font-bold tracking-widest uppercase">
              03 — Protect
            </p>
            <h3 className="mt-2 text-lg font-bold">
              Support animal rescue
            </h3>
            <p className="mt-1 text-sm text-white/65">
              Report animals in need and follow rescue progress.
            </p>
          </div>
        </div>
      </section>

      {/* AI MATCHER */}
      <section
        id="matcher-assessment"
        className="bg-[#FFF8EA] px-5 py-16 sm:px-8 xl:px-16 2xl:px-24 lg:py-24"
      >
        <div className="mx-auto max-w-[1800px]">

          <div className="mb-12 grid items-end gap-10 lg:grid-cols-[0.8fr_1.2fr] xl:gap-20">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#C17A12]">
                Intelligent pet matching
              </p>

              <h2 className="mt-4 text-4xl font-extrabold leading-tight tracking-tight text-[#082F40] sm:text-5xl">
                The right pet.
                <br />
                The right home.
              </h2>
            </div>

            <p className="max-w-2xl text-base leading-relaxed text-[#687D7B] sm:text-lg">
              A successful adoption begins with understanding your
              lifestyle. Answer a few questions about your home,
              schedule and experience. Our AI matcher will help identify
              pets that may be a good fit.
            </p>
          </div>

          <div className="grid gap-12 border-t border-[#DCE5D9] pt-10 lg:grid-cols-[1.05fr_0.95fr] xl:gap-20">

            {/* QUESTIONS */}
            <form onSubmit={handleQuizSubmit}>
              <div className="mb-8 flex items-center justify-between gap-4">
                <div>
                  <h3 className="text-xl font-bold text-[#082F40]">
                    Tell us about your lifestyle
                  </h3>
                  <p className="mt-1 text-sm text-[#829087]">
                    Five details to help us find a suitable match.
                  </p>
                </div>

                <span className="shrink-0 text-xs font-bold text-[#C17A12]">
                  5 QUESTIONS
                </span>
              </div>

              <div className="grid gap-x-7 gap-y-7 sm:grid-cols-2">
                {fields.map((field) => (
                  <div
                    key={field.name}
                    className={
                      field.name === 'experience' ? 'sm:col-span-2' : ''
                    }
                  >
                    <label className="mb-3 block text-xs font-bold tracking-wide text-[#526B68]">
                      {field.label}
                    </label>

                    <select
                      value={field.value}
                      onChange={(e) =>
                        updateProfile(field.name, e.target.value)
                      }
                      className="w-full rounded-none border-0 border-b border-[#BFCBC0] bg-transparent px-0 py-3 text-sm text-[#082F40] transition focus:border-[#0C514E] focus:outline-none focus:ring-0"
                    >
                      {field.options.map((option) => (
                        <option key={option} value={option}>
                          {option}
                        </option>
                      ))}
                    </select>
                  </div>
                ))}
              </div>

              <div className="mt-10 flex flex-col gap-5 sm:flex-row sm:items-center">
                <button
                  type="submit"
                  disabled={isMatchLoading}
                  className="rounded-full bg-[#0C514E] px-8 py-4 text-sm font-bold text-white transition hover:bg-[#082F40] disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {isMatchLoading
                    ? 'Finding suitable matches...'
                    : 'Generate My Pet Match →'}
                </button>

                <p className="text-xs text-[#829087]">
                  AI-assisted suggestions based on your answers.
                </p>
              </div>
            </form>

            {/* RESULTS */}
            <div className="flex min-h-[390px] flex-col rounded-3xl border border-[#DCE5D9] bg-[#EAF0E9] p-7 sm:p-10 lg:p-12">

              <div className="flex items-center justify-between gap-4 border-b border-[#CCD9CD] pb-5">
                <div>
                  <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#C17A12]">
                    Your results
                  </p>

                  <h3 className="mt-2 text-2xl font-bold text-[#082F40]">
                    AI Match Analysis
                  </h3>
                </div>

                <span className="rounded-full border border-[#B9CBB9] px-3 py-2 text-center text-[10px] font-bold text-[#0C514E] sm:text-xs">
                  PAWSOMEADAPT AI
                </span>
              </div>

              <div className="flex-1 pt-7">
                {isMatchLoading ? (
                  <div className="py-12">
                    <div className="mb-5 h-8 w-8 animate-spin rounded-full border-[3px] border-[#B9CBB9] border-t-[#0C514E]" />

                    <h4 className="text-lg font-bold text-[#082F40]">
                      Analyzing your lifestyle
                    </h4>

                    <p className="mt-2 text-sm leading-6 text-[#718078]">
                      Please wait while we prepare your pet compatibility
                      suggestions.
                    </p>
                  </div>
                ) : matchResult ? (
                  <div className="whitespace-pre-line text-sm leading-7 text-[#526B68]">
                    {matchResult}
                  </div>
                ) : (
                  <div className="py-12">
                    <p className="text-4xl font-extrabold text-[#B9CBB9]">
                      01
                    </p>

                    <h4 className="mt-5 text-xl font-bold text-[#082F40]">
                      Your match story starts here.
                    </h4>

                    <p className="mt-3 max-w-sm text-sm leading-7 text-[#718078]">
                      Complete the lifestyle questions to receive an
                      AI-generated analysis of the types of pets that
                      may suit your home and routine.
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ADOPTION AND RESCUE */}
      <section className="bg-white px-5 py-16 sm:px-8 xl:px-16 2xl:px-24 lg:py-24">
        <div className="mx-auto max-w-[1800px]">

          <div className="mb-12 max-w-2xl">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#C17A12]">
              Make a difference
            </p>

            <h2 className="mt-4 text-4xl font-extrabold text-[#082F40] sm:text-5xl">
              Two ways to change a life.
            </h2>

            <p className="mt-4 leading-relaxed text-[#718078]">
              Whether you are looking for a companion or trying to help
              an animal in need, PawsomeAdapt brings both journeys together.
            </p>
          </div>

          <div className="grid gap-6 md:grid-cols-2">

            <a
              href="/adoption"
              className="group rounded-3xl bg-[#F1F3EC] p-8 transition hover:bg-[#E6EDE4] sm:p-12"
            >
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#C17A12]">
                Find a forever home
              </p>

              <h3 className="mt-5 text-3xl font-extrabold text-[#082F40] sm:text-4xl">
                Pet Adoption
              </h3>

              <p className="mt-4 max-w-md text-sm leading-relaxed text-[#718078] sm:text-base">
                Discover dogs and cats available for adoption and
                rehoming. Your next best friend could be waiting here.
              </p>

              <span className="mt-8 inline-block text-sm font-bold text-[#0C514E] transition group-hover:translate-x-2">
                Browse pets →
              </span>
            </a>

            <a
              href="/report-animal"
              className="group rounded-3xl bg-[#082F40] p-8 transition hover:bg-[#0C514E] sm:p-12"
            >
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#F8B84B]">
                Be there when it matters
              </p>

              <h3 className="mt-5 text-3xl font-extrabold text-white sm:text-4xl">
                Animal Rescue
              </h3>

              <p className="mt-4 max-w-md text-sm leading-relaxed text-white/70 sm:text-base">
                Report stray, injured or abandoned animals and help
                connect them with people who can provide support.
              </p>

              <span className="mt-8 inline-block text-sm font-bold text-[#F8B84B] transition group-hover:translate-x-2">
                Report an animal →
              </span>
            </a>

          </div>
        </div>
      </section>

    </main>
  );
}
