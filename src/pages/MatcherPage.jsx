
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
      label: '01 / LIVING ENVIRONMENT',
      value: profile.housing,
      options: [
        'Apartment',
        'Townhouse',
        'Suburban House (Fenced)',
      ],
    },
    {
      name: 'workHours',
      label: '02 / DAILY AVAILABILITY',
      value: profile.workHours,
      options: [
        'Remote (0-2 hours away)',
        'Part Time (3-5 hours away)',
        'Full Time Office (6-9 hours away)',
      ],
    },
    {
      name: 'activityLevel',
      label: '03 / ACTIVITY PREFERENCE',
      value: profile.activityLevel,
      options: [
        'Low energy / Cuddling',
        'Moderate walks',
        'High intensity runs/hikes',
      ],
    },
    {
      name: 'hasChildren',
      label: '04 / CHILDREN AT HOME',
      value: profile.hasChildren,
      options: [
        'No',
        'Yes (Under 10 years old)',
      ],
    },
    {
      name: 'experience',
      label: '05 / PET EXPERIENCE',
      value: profile.experience,
      options: [
        'Beginner (First-time owner)',
        'Intermediate (Had a family pet)',
        'Expert (Experienced trainer)',
      ],
    },
  ];

  const selectClass =
    'w-full appearance-none border border-[#D8DDD5] bg-white px-4 py-4 text-sm text-[#263B32] outline-none transition focus:border-[#36594A] focus:ring-2 focus:ring-[#36594A]/15 rounded-sm';

  return (
    <main className="min-h-screen w-full overflow-hidden bg-[#F7F5EF] text-[#263B32]">

      {/* HERO */}
      <section className="px-5 pb-16 pt-12 sm:px-10 lg:px-16 lg:pb-24 lg:pt-20">
        <div className="mx-auto max-w-[1450px]">

          <div className="mb-8 flex items-center justify-between border-b border-[#D8DDD5] pb-4">
            <p className="text-[10px] font-bold uppercase tracking-[0.3em] text-[#36594A] sm:text-xs">
              PAWSOMEADAPT / COMPANION FINDER
            </p>

            <p className="text-[10px] uppercase tracking-[0.2em] text-[#858C80] sm:text-xs">
              A better beginning
            </p>
          </div>

          <div className="grid items-center gap-12 lg:grid-cols-[1fr_1.05fr] lg:gap-16">

            {/* HERO TEXT */}
            <div className="py-4">
              <div className="inline-flex items-center gap-2 rounded-full bg-[#E4EBE2] px-4 py-2">
                <span className="h-2 w-2 rounded-full bg-[#C77D59]" />
                <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#36594A]">
                  MORE THAN AN ADOPTION
                </p>
              </div>

              <h1 className="mt-7 max-w-2xl text-[54px] font-semibold leading-[0.98] tracking-[-0.055em] text-[#263B32] sm:text-7xl lg:text-[86px]">
                A bond that
                <br />
                lasts <span className="font-serif italic font-normal text-[#B87350]">forever.</span>
              </h1>

              <p className="mt-8 max-w-md text-sm leading-8 text-[#70796F] sm:text-base">
                Somewhere, an animal is waiting for a place to call home.
                Find a companion who fits your lifestyle and give a
                beautiful story a new beginning.
              </p>

              <div className="mt-9 flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={scrollToMatcher}
                  className="bg-[#36594A] px-7 py-4 text-xs font-semibold uppercase tracking-wider text-white transition hover:bg-[#263B32]"
                >
                  Find your companion
                  <span className="ml-4">→</span>
                </button>

                <a
                  href="/report-animal"
                  className="border border-[#A9B8A8] px-7 py-4 text-xs font-semibold uppercase tracking-wider text-[#36594A] transition hover:border-[#C77D59] hover:bg-[#F0E3D9] hover:text-[#9D5F43]"
                >
                  Report an animal
                </a>
              </div>

              <div className="mt-14 grid max-w-md grid-cols-2 border-t border-[#D8DDD5] pt-6">
                <div>
                  <p className="text-xs uppercase tracking-widest text-[#92988E]">
                    Our purpose
                  </p>
                  <p className="mt-2 text-sm font-semibold text-[#36594A]">
                    Every life matters.
                  </p>
                </div>

                <div>
                  <p className="text-xs uppercase tracking-widest text-[#92988E]">
                    Our approach
                  </p>
                  <p className="mt-2 text-sm font-semibold text-[#36594A]">
                    Adoption with care.
                  </p>
                </div>
              </div>
            </div>

            {/* HERO IMAGE */}
            <div className="relative">
              <div className="relative h-[390px] overflow-hidden bg-[#E4EBE2] sm:h-[540px] lg:h-[620px]">
                <img
                  src="https://images.unsplash.com/photo-1552053831-71594a27632d?auto=format&fit=crop&w=1400&q=90"
                  alt="Dog looking for a loving home"
                  className="h-full w-full object-cover"
                />

                <div className="absolute inset-0 bg-gradient-to-t from-[#263B32]/65 via-transparent to-transparent" />

                <div className="absolute bottom-7 left-7 text-white sm:bottom-10 sm:left-10">
                  <p className="text-[10px] font-semibold uppercase tracking-[0.3em]">
                    A NEW CHAPTER
                  </p>

                  <h2 className="mt-2 font-serif text-3xl italic sm:text-4xl">
                    Starts with love.
                  </h2>
                </div>

                <div className="absolute right-5 top-5 border border-white/70 bg-[#263B32]/20 px-4 py-3 text-[10px] font-semibold uppercase tracking-[0.2em] text-white backdrop-blur-sm">
                  PAWSOMEADAPT / 01
                </div>
              </div>

              <div className="mt-4 flex items-center justify-between border-b border-[#D8DDD5] pb-4">
                <p className="text-[10px] uppercase tracking-[0.2em] text-[#858C80]">
                  Companionship. Care. Commitment.
                </p>

                <p className="text-xs font-semibold text-[#36594A]">
                  EST. WITH PURPOSE
                </p>
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* PURPOSE SECTION */}
      <section className="bg-[#263B32] px-5 py-16 text-[#F7F5EF] sm:px-10 lg:px-16 lg:py-20">
        <div className="mx-auto max-w-[1450px]">

          <div className="mb-12 flex flex-col justify-between gap-5 border-b border-white/20 pb-8 sm:flex-row sm:items-end">
            <div>
              <p className="text-[10px] uppercase tracking-[0.3em] text-[#C5D3C2]">
                THE PAWSOMEADAPT APPROACH
              </p>

              <h2 className="mt-4 max-w-xl text-3xl font-semibold tracking-tight sm:text-4xl">
                Making a difference, one life at a time.
              </h2>
            </div>

            <p className="max-w-sm text-sm leading-7 text-[#C4CEC2]">
              Bringing people, pets and animal welfare together
              through meaningful connections.
            </p>
          </div>

          <div className="grid gap-10 sm:grid-cols-3">
            {[
              {
                number: '01 / DISCOVER',
                title: 'Find a companion',
                description: 'Explore animals waiting for adoption and rehoming.',
              },
              {
                number: '02 / CONNECT',
                title: 'Find the right match',
                description: 'Discover companions that suit your lifestyle with AI-assisted matching.',
              },
              {
                number: '03 / PROTECT',
                title: 'Make rescue possible',
                description: 'Report animals in need and help connect them with rescue providers.',
              },
            ].map((item) => (
              <div key={item.number} className="border-l border-[#A9BDAA]/60 pl-5">
                <p className="text-xs tracking-widest text-[#C5D3C2]">
                  {item.number}
                </p>

                <h3 className="mt-5 text-xl font-semibold">
                  {item.title}
                </h3>

                <p className="mt-3 text-sm leading-7 text-[#C4CEC2]">
                  {item.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* AI MATCHING SECTION */}
      <section
        id="matcher-assessment"
        className="bg-[#F1F2EB] px-5 py-16 sm:px-10 lg:px-16 lg:py-24"
      >
        <div className="mx-auto max-w-[1450px]">

          {/* MATCHER INTRO */}
          <div className="grid gap-8 border-b border-[#D2D9CF] pb-12 lg:grid-cols-2 lg:items-end">
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-[0.3em] text-[#B87350]">
                INTELLIGENT PET MATCHING / 01
              </p>

              <h2 className="mt-5 text-5xl font-semibold leading-[1.05] tracking-[-0.04em] text-[#263B32] sm:text-6xl">
                Not just a pet.
                <br />
                <span className="font-serif font-normal italic text-[#B87350]">
                  Your perfect companion.
                </span>
              </h2>
            </div>

            <p className="max-w-lg text-sm leading-8 text-[#70796F] lg:justify-self-end">
              Every home is different. Tell us about your environment,
              daily routine and experience with animals. Our AI matcher
              will help identify companions that may fit your lifestyle.
            </p>
          </div>

          {/* FORM AND RESULTS */}
          <div className="mt-12 grid gap-12 lg:grid-cols-[1.05fr_0.95fr] lg:gap-16">

            {/* FORM */}
            <form onSubmit={handleQuizSubmit}>
              <div className="mb-9 flex items-end justify-between border-b border-[#D2D9CF] pb-5">
                <div>
                  <p className="text-[10px] font-semibold uppercase tracking-[0.25em] text-[#B87350]">
                    YOUR PROFILE
                  </p>

                  <h3 className="mt-3 text-2xl font-semibold tracking-tight text-[#263B32]">
                    Let's get to know you.
                  </h3>
                </div>

                <p className="text-xs text-[#858C80]">
                  05 QUESTIONS
                </p>
              </div>

              <div className="grid gap-x-7 gap-y-8 sm:grid-cols-2">
                {fields.map((field) => (
                  <div
                    key={field.name}
                    className={
                      field.name === 'experience'
                        ? 'sm:col-span-2'
                        : ''
                    }
                  >
                    <label
                      htmlFor={field.name}
                      className="mb-3 block text-[10px] font-bold tracking-[0.16em] text-[#596B5D]"
                    >
                      {field.label}
                    </label>

                    <select
                      id={field.name}
                      name={field.name}
                      value={field.value}
                      onChange={(e) =>
                        updateProfile(field.name, e.target.value)
                      }
                      className={selectClass}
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

              <div className="mt-10 flex flex-col gap-4">
                <button
                  type="submit"
                  disabled={isMatchLoading}
                  className="w-full bg-[#36594A] px-8 py-5 text-sm font-semibold uppercase tracking-wider text-white transition hover:bg-[#263B32] disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"
                >
                  {isMatchLoading
                    ? 'Analyzing your profile...'
                    : 'Generate my pet match →'}
                </button>

                <p className="text-xs text-[#858C80]">
                  Your answers help generate personalized
                  AI-assisted compatibility suggestions.
                </p>
              </div>
            </form>

            {/* AI RESULTS */}
            <div className="flex min-h-[440px] flex-col bg-[#263B32] p-7 text-[#F7F5EF] sm:p-10">
              <div className="flex items-center justify-between gap-4 border-b border-white/20 pb-6">
                <div>
                  <p className="text-[10px] font-semibold uppercase tracking-[0.25em] text-[#C5D3C2]">
                    PAWSOMEADAPT INTELLIGENCE
                  </p>

                  <h3 className="mt-3 text-2xl font-semibold">
                    Your match analysis
                  </h3>
                </div>

                <div className="border border-[#A9BDAA]/60 px-3 py-2 text-[10px] font-semibold tracking-widest text-[#DCE6DC]">
                  AI / 01
                </div>
              </div>

              <div className="flex flex-1 flex-col justify-center pt-8">
                {isMatchLoading ? (
                  <div className="py-12">
                    <div className="mb-6 h-9 w-9 animate-spin rounded-full border-2 border-[#718779] border-t-[#F7F5EF]" />

                    <h4 className="text-xl font-semibold">
                      Understanding your lifestyle
                    </h4>

                    <p className="mt-3 max-w-sm text-sm leading-7 text-[#C4CEC2]">
                      We're analyzing your answers to prepare
                      your pet compatibility suggestions.
                    </p>
                  </div>
                ) : matchResult ? (
                  <div>
                    <p className="mb-5 text-[10px] font-semibold uppercase tracking-[0.25em] text-[#D9A184]">
                      MATCH ANALYSIS COMPLETE
                    </p>

                    <div className="whitespace-pre-line text-sm leading-8 text-[#F0F1E9]">
                      {matchResult}
                    </div>
                  </div>
                ) : (
                  <div className="py-12">
                    <p className="font-serif text-6xl italic text-[#718779]">
                      01
                    </p>

                    <h4 className="mt-7 text-2xl font-semibold">
                      Your story starts here.
                    </h4>

                    <p className="mt-4 max-w-sm text-sm leading-8 text-[#C4CEC2]">
                      Complete your lifestyle profile to discover
                      the types of companions that may be suitable
                      for your home and everyday routine.
                    </p>

                    <div className="mt-9 h-px w-full bg-white/20" />

                    <p className="mt-5 text-[10px] uppercase tracking-[0.2em] text-[#A9BDAA]">
                      WAITING FOR YOUR PROFILE
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ADOPTION AND RESCUE */}
      <section className="bg-[#F7F5EF] px-5 py-16 sm:px-10 lg:px-16 lg:py-24">
        <div className="mx-auto max-w-[1450px]">

          <div className="mb-12">
            <p className="text-[10px] font-semibold uppercase tracking-[0.3em] text-[#B87350]">
              TAKE THE NEXT STEP
            </p>

            <h2 className="mt-5 max-w-2xl text-4xl font-semibold leading-tight tracking-tight text-[#263B32] sm:text-6xl">
              Every action can
              <br />
              <span className="font-serif font-normal italic text-[#B87350]">
                change a life.
              </span>
            </h2>

            <p className="mt-5 max-w-lg text-sm leading-8 text-[#70796F]">
              Be part of a community that believes every animal
              deserves care, protection and a loving home.
            </p>
          </div>

          <div className="grid gap-5 md:grid-cols-2">

            {/* ADOPTION */}
            <a
              href="/adoption"
              className="group flex min-h-[300px] flex-col justify-between border border-[#C9D5C7] bg-[#E8EEE5] p-8 transition duration-300 hover:border-[#36594A] hover:bg-[#DFE9DC] sm:p-11"
            >
              <div>
                <p className="text-[10px] font-bold uppercase tracking-[0.25em] text-[#66806C]">
                  01 / FIND A HOME
                </p>

                <h3 className="mt-8 text-4xl font-semibold tracking-tight text-[#263B32]">
                  Pet Adoption
                </h3>

                <p className="mt-5 max-w-sm text-sm leading-7 text-[#637366]">
                  Discover dogs and cats waiting for adoption or
                  rehoming. Your next companion may be closer than
                  you think.
                </p>
              </div>

              <div className="mt-10 flex items-center justify-between border-t border-[#B8C9B6] pt-5">
                <span className="text-xs font-semibold uppercase tracking-widest text-[#36594A]">
                  Explore available pets
                </span>

                <span className="text-xl text-[#36594A] transition group-hover:translate-x-2">
                  →
                </span>
              </div>
            </a>

            {/* RESCUE */}
            <a
              href="/report-animal"
              className="group flex min-h-[300px] flex-col justify-between bg-[#F0E2D8] p-8 transition duration-300 hover:bg-[#EAD5C7] sm:p-11"
            >
              <div>
                <p className="text-[10px] font-bold uppercase tracking-[0.25em] text-[#A56C50]">
                  02 / PROTECT A LIFE
                </p>

                <h3 className="mt-8 text-4xl font-semibold tracking-tight text-[#563B30]">
                  Animal Rescue
                </h3>

                <p className="mt-5 max-w-sm text-sm leading-7 text-[#846B5E]">
                  Report injured, abandoned or stray animals and
                  help connect them with people who can provide
                  the support they need.
                </p>
              </div>

              <div className="mt-10 flex items-center justify-between border-t border-[#D8BBA9] pt-5">
                <span className="text-xs font-semibold uppercase tracking-widest text-[#965D43]">
                  Report an animal
                </span>

                <span className="text-xl text-[#965D43] transition group-hover:translate-x-2">
                  →
                </span>
              </div>
            </a>

          </div>
        </div>
      </section>

      {/* CLOSING SECTION */}
      <section className="bg-[#263B32] px-5 py-16 text-center text-[#F7F5EF] sm:px-10 lg:py-20">
        <p className="text-[10px] font-semibold uppercase tracking-[0.3em] text-[#C5D3C2]">
          PAWSOMEADAPT
        </p>

        <h2 className="mx-auto mt-6 max-w-3xl font-serif text-4xl italic leading-tight sm:text-6xl">
          "A little love can change an entire life."
        </h2>

        <p className="mt-6 text-xs uppercase tracking-[0.2em] text-[#C5D3C2]">
          Every paw deserves a place to belong.
        </p>
      </section>

    </main>
  );
}
