import React, { useEffect, useState } from "react";
import { assets } from "../../assets/assets";

const OurStory = () => {
  const [count, setCount] = useState(0);
  const [count1, setCount1] = useState(0);
  const [count3, setCount3] = useState(0);

  useEffect(() => {
    let current = 0;

    const interval = setInterval(() => {
      current += 1;
      setCount(current);

      if (current === 500) {
        clearInterval(interval);
      }
    }, 3);

    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    let current = 0;

    const interval = setInterval(() => {
      current += 1;
      setCount1(current);

      if (current === 2000) {
        clearInterval(interval);
      }
    }, 1);

    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    let current = 0;

    const interval = setInterval(() => {
      current += 1;
      setCount3(current);

      if (current === 5) {
        clearInterval(interval);
      }
    }, 500);

    return () => clearInterval(interval);
  }, []);

  return (
    <div className="flex flex-row max-[1000px]:flex-col justify-around items-center gap-8 p-8 pt-12 max-[600px]:p-4">
      {/* Left Section */}
      <div className="left-section w-1/2 max-[1000px]:hidden flex justify-center">
        <img
          src={assets.story_img}
          className="w-160 max-w-full object-contain"
          alt="Our handmade crochet story"
        />
      </div>

      {/* Right Section */}
      <div className="right-section w-180 max-w-full max-[1000px]:w-full">
        <div className="border-b border-dashed border-[#CFA3AA]">
          <h1 className="text-2xl text-[#C9828F] font-semibold">Our Story</h1>

          <h2 className="text-[#4A3835] text-5xl max-[600px]:text-3xl py-6 font-[Allura]">
            Little Loops, Lots of Love ♡
            <br />
            <span className="ml-2 text-[#C9828F]">
              Welcome to CuddleLoops ♡
            </span>
          </h2>

          <p className="text-[#746966] text-lg max-[600px]:text-base">
            Hi, I'm the creative heart behind CuddleLoops – a place where
            creativity, yarn and love come together.
            <br />
            <br />
            What started as a love for handmade crafts turned into a beautiful
            little journey of creating things that make people smile. From
            delicate crochet flowers and adorable cuddly toys to charming
            accessories and cozy home décor, every piece is made with patience,
            creativity and lots of love.
            <br />
            <br />
            
            I believe that handmade things hold a special kind of magic. Every
            stitch has a little story, every color brings a little joy, and
            every creation is made to make someone's day extra special.
            <br />
            <br />

            At CuddleLoops, no two creations are just ordinary things. They are
            little bundles of happiness, made stitch by stitch and designed to
            be treasured.
            <br />
          
            Thank you for being a part of our little handmade world. ♡
          </p>

          <p className="text-[#C9828F] cursive text-2xl max-[600px]:text-xl py-6 font-[Allura] font-semibold">
            ~ The CuddleLoops Family 🎀
          </p>
        </div>

        {/* Statistics */}
        <div className="statistics p-10 max-[600px]:p-4 flex gap-20 max-[1200px]:gap-10 max-[600px]:gap-4 justify-around max-[600px]:flex-wrap">
          <div className="sections text-center">
            <h1 className="text-[#9F5B69] font-semibold text-3xl max-[600px]:text-2xl font-[Allura]">
              {count} +
            </h1>
            <p className="text-[#4A3835] text-sm max-[600px]:text-xs">
              Happy Customers
            </p>
          </div>

          <div className="sections text-center">
            <h1 className="text-[#9F5B69] font-semibold text-3xl max-[600px]:text-2xl font-[Allura]">
              {count1} +
            </h1>
            <p className="text-[#4A3835] text-sm max-[600px]:text-xs">
              Pieces Made
            </p>
          </div>

          <div className="sections text-center">
            <h1 className="text-[#9F5B69] font-semibold text-3xl max-[600px]:text-2xl font-[Allura]">
              {count3} ★
            </h1>
            <p className="text-[#4A3835] text-sm max-[600px]:text-xs">
              Average Rating
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default OurStory;
