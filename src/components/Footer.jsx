
import React from 'react';
import { Link } from 'react-router-dom';

function Footer() {
  return (
    <footer className="mt-auto bg-[#1D4032] text-white">
      <div className="mx-auto grid max-w-[1500px] gap-10 px-6 py-12 sm:grid-cols-2 lg:grid-cols-3 lg:px-12">

        <div>
          <h2 className="text-3xl font-semibold text-[#F8F7F2]"
            style={{ fontFamily: "'Playfair Display', serif" }}>
            PawsomeAdapt
          </h2>
          <p className="mt-4 max-w-sm text-sm leading-7 text-white/65">
            Every rescued animal deserves safety, kindness and a place to call home.
            Together, we can give them a second chance at life.
          </p>
        </div>

        <div>
          <h3 className="text-xs font-bold uppercase tracking-[0.2em] text-[#D6B58F]">
            Explore
          </h3>
          <div className="mt-5 flex flex-col items-start gap-3 text-sm text-white/70">
            <Link to="/" className="hover:text-white">AI Pet Matcher</Link>
            <Link to="/adoption" className="hover:text-white">Find a Pet</Link>
            <Link to="/report-animal" className="hover:text-white">Report an Animal</Link>
            <Link to="/track-rescue" className="hover:text-white">Track Rescue</Link>
          </div>
        </div>

        <div>
          <h3 className="text-xs font-bold uppercase tracking-[0.2em] text-[#D6B58F]">
            Our Purpose
          </h3>
          <p className="mt-5 text-sm leading-7 text-white/70">
            Connecting animals in need with people who care.
            Supporting responsible adoption and animal rescue through technology.
          </p>
          <p className="mt-4 text-xs font-semibold text-[#D6B58F]">
            Supporting the spirit of UN Sustainable Development Goal 11
          </p>
        </div>
      </div>

      <div className="border-t border-white/10">
        <div className="mx-auto flex max-w-[1500px] flex-col justify-between gap-3 px-6 py-5 text-xs text-white/50 sm:flex-row lg:px-12">
          <p>© 2026 PawsomeAdapt. All rights reserved.</p>
          <p>Built with care for every paw.</p>
        </div>
      </div>
    </footer>
  );
}

export default Footer;
