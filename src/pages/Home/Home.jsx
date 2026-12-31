
import { assets } from "../../assets/assets";

import Reviews from "../Reviews/Reviews";
import Contact from "../Contact/Contact";
import OurStory from "../OurStory/OurStory";
import Collections from "../Collections/Collections";

const Home = () => {
  return (
    <>
      {/* ---------------- HERO SECTION ---------------- */}

      <div className="bg-[#FFF8F4] flex flex-row justify-around mx-15 max-[530px]:mx-6 rounded-xl border-2 border-dashed border-[#CFA3AA]">

        {/* Left Content */}

        <div className="p-10 Home-left">

          <p className="bg-[#F5E3E6] text-[#9F5B69] p-2 px-4 rounded-full inline-block max-[532px]:text-sm">
            ♡ HANDMADE WITH LOVE, STITCH BY STITCH
          </p>

          <h1 className="text-[#4A3835] cursive text-5xl py-10 font-[Allura] max-[1220px]:text-3xl">
            Little Loops,
            <br />
            Lots of
            <span className="ml-2 text-[#C9828F]">
              Love ♡
            </span>
          </h1>

          <p className="w-140 text-[#746966] max-[1220px]:w-120 max-[1120px]:w-100 max-[1120px]:text-base max-[590px]:text-sm max-[590px]:w-80 max-[530px]:w-60">
            Welcome to CuddleLoops – a little world of handmade
            happiness! Discover adorable crochet flowers, cuddly
            companions, charming accessories and thoughtful gifts,
            lovingly crafted to make every moment extra special.
          </p>

          {/* Buttons */}

          <div className="buttons text-[#4A3835] font-semibold my-10 max-[590px]:my-7 max-[554px]:flex max-[554px]:flex-col max-[554px]:gap-2">

            <button
              style={{ backgroundImage: `url(${assets.wallpaper_2})` }}
              onClick={() => window.location.href = "/collections"}
              className="bg-cover bg-no-repeat bg-center rounded-full px-6 py-1.5 hover:text-[#9F5B69] transition-transform duration-300 ease-out hover:-translate-y-1 border border-[#BFAEA5]"
            >
              Shop Our Collection →
            </button>

            <button
              style={{ backgroundImage: `url(${assets.wallpaper_2})` }}
              onClick={() => window.location.href = "/ourStory"}
              className="bg-cover bg-no-repeat bg-center mx-3 rounded-full px-6 py-1.5 hover:text-[#9F5B69] transition-transform duration-300 ease-out hover:-translate-y-1 border border-[#BFAEA5] max-[554px]:mx-0"
            >
              Our Little Story ♡
            </button>

          </div>
        </div>

        {/* Right Image */}

        <div className="Home-right flex items-center justify-center p-10 max-[1220px]:p-8 max-[1120px]:p-6 max-[950px]:hidden">

          <div className="bg-[#F1E8DF] rounded-full p-8">

            <img
              src={assets.img_13}
              alt="Beautiful handmade crochet creation by CuddleLoops"
              className="h-80 w-80 object-contain max-[1120px]:h-65 max-[1120px]:w-65"
            />

          </div>
        </div>

      </div>

      {/* ---------------- COLLECTIONS SECTION ---------------- */}

      <div className="border-b-2 border-dotted border-[#CFA3AA]">
        <Collections homePage={true} />
      </div>

      {/* ---------------- OUR STORY SECTION ---------------- */}

      <OurStory />

      {/* ---------------- DECORATIVE RIBBON ---------------- */}

      <div className="relative h-0 z-10">

        <img
          src={assets.ribbon}
          alt=""
          className="absolute top-0 left-0 -translate-y-1/2 w-full h-[75px] object-cover object-center pointer-events-none"
        />

      </div>

      {/* ---------------- REVIEWS SECTION ---------------- */}

      <Reviews className="bg-[#FFF8F4] py-10" />

      {/* ---------------- CONTACT SECTION ---------------- */}

      <Contact />

    </>
  );
};

export default Home;
