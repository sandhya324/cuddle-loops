import { Link } from "react-router-dom";

import { FaInstagram } from "react-icons/fa";
import { MdOutlineMail } from "react-icons/md";
import { FaWhatsapp } from "react-icons/fa6";

import { assets } from "../../assets/assets";

const Footer = () => {
  return (
    <div
      style={{
        backgroundImage: `url(${assets.wallpaper_3})`,
        backgroundSize: "cover",
        backgroundPosition: "center",
      }}
      className="w-full"
    >
      {/* Footer Main Section */}

      <div
        className="flex justify-between gap-10 p-8 px-15
                   max-[1000px]:flex-wrap
                   max-[1000px]:gap-12
                   max-[600px]:flex-col
                   max-[600px]:gap-8
                   max-[600px]:p-6"
      >

        {/* Left Section */}

        <div
          className="footer-left max-w-sm
                     max-[1000px]:w-[45%]
                     max-[600px]:w-full"
        >

          {/* Brand Logo */}

          <div className="flex items-center gap-3">

            <img
              src={assets.logo}
              alt="CuddleLoops handmade crochet logo"
              className="w-16 h-16 rounded-full object-cover shrink-0"
            />

            <div className="logo-text">

              <h5 className="text-xl font-semibold text-[#4A3835] leading-tight">
                CuddleLoops
              </h5>

              <p className="text-[11px] tracking-[2px] text-[#9F5B69] font-medium mt-1">
                LITTLE LOOPS, LOTS OF LOVE.
              </p>

            </div>
          </div>

          {/* Brand Description */}

          <div className="mt-7">

            <p className="text-lg font-medium text-[#4A3835]">
              Handmade with love, stitched with happiness.
            </p>

            <p className="mt-2 text-sm leading-7 text-[#746966] max-w-xs">
              From adorable crochet flowers to cuddly companions,
              every little creation is thoughtfully handmade with
              care, creativity and lots of love.
            </p>

          </div>

          {/* Social Links */}

          <div className="flex items-center gap-3 mt-6">

            <a
              href="#"
              aria-label="Instagram"
              target="_blank"
              rel="noreferrer"
              className="w-11 h-11 flex items-center justify-center rounded-full
                         bg-[#FFFDFC] border border-[#D8C9BE] text-[#9F5B69]
                         text-xl shadow-sm transition-all duration-300
                         hover:-translate-y-1 hover:bg-[#9F5B69] hover:text-white"
            >
              <FaInstagram />
            </a>

            <a
              href="mailto:hello@cuddleloops.com"
              aria-label="Email"
              className="w-11 h-11 flex items-center justify-center rounded-full
                         bg-[#FFFDFC] border border-[#D8C9BE] text-[#9F5B69]
                         text-xl shadow-sm transition-all duration-300
                         hover:-translate-y-1 hover:bg-[#9F5B69] hover:text-white"
            >
              <MdOutlineMail />
            </a>

            <a
              href="#"
              aria-label="WhatsApp"
              target="_blank"
              rel="noreferrer"
              className="w-11 h-11 flex items-center justify-center rounded-full
                         bg-[#FFFDFC] border border-[#D8C9BE] text-[#9F5B69]
                         text-xl shadow-sm transition-all duration-300
                         hover:-translate-y-1 hover:bg-[#9F5B69] hover:text-white"
            >
              <FaWhatsapp />
            </a>

          </div>
        </div>

        {/* Useful Links */}

        <div
          className="quick-links
                     max-[1000px]:w-[35%]
                     max-[600px]:w-full"
        >

          <h2 className="font-semibold text-lg text-[#4A3835]">
            Explore CuddleLoops
          </h2>

          <div className="flex flex-col pt-5 gap-3 text-[#746966] text-sm">

            <Link
              to="/shop"
              className="transition-all duration-300 hover:translate-x-1 hover:text-[#9F5B69]"
            >
              Shop All
            </Link>

            <Link
              to="/collections"
              className="transition-all duration-300 hover:translate-x-1 hover:text-[#9F5B69]"
            >
              Our Collections
            </Link>

            <Link
              to="/our-story"
              className="transition-all duration-300 hover:translate-x-1 hover:text-[#9F5B69]"
            >
              Our Story
            </Link>

            <Link
              to="/reviews"
              className="transition-all duration-300 hover:translate-x-1 hover:text-[#9F5B69]"
            >
              Customer Love
            </Link>

            <Link
              to="/contact"
              className="transition-all duration-300 hover:translate-x-1 hover:text-[#9F5B69]"
            >
              Contact Us
            </Link>

          </div>
        </div>

        {/* Right Section */}

        <div
          className="footer-right
                     max-[1000px]:w-[45%]
                     max-[600px]:w-full"
        >

          <h2 className="font-semibold text-lg text-[#4A3835]">
            Get in Touch
          </h2>

          {/* Email */}

          <div className="flex items-start gap-3 mt-5">

            <MdOutlineMail className="mt-1 text-xl text-[#9F5B69] shrink-0" />

            <div>

              <h5 className="font-medium text-[#4A3835]">
                Email
              </h5>

              <a
                href="mailto:hello@cuddleloops.com"
                className="text-sm text-[#746966] mt-1 break-words hover:text-[#9F5B69]"
              >
                hello@cuddleloops.com
              </a>

            </div>
          </div>

          {/* Brand Message */}

          <div className="flex items-start gap-3 mt-5">

            <span className="mt-1 text-lg text-[#9F5B69]">
              ♡
            </span>

            <div>

              <h5 className="font-medium text-[#4A3835]">
                Our Promise
              </h5>

              <p className="text-sm text-[#746966] mt-1">
                Every stitch is made with love and care.
              </p>

            </div>
          </div>

        </div>
      </div>

      {/* Footer Bottom */}

      <div className="footer-bottom border-t border-[#D8C9BE] py-4 px-4 text-center">

        <p className="text-xs leading-6 text-[#746966]">
          Little loops, lots of love. Made with care, just for you. ♡
        </p>

        <p className="text-xs text-[#9F5B69] mt-1">
          © {new Date().getFullYear()} CuddleLoops. All rights reserved.
        </p>

      </div>
    </div>
  );
};

export default Footer;