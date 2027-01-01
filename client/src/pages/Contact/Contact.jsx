import { useState } from "react";
import { Link } from "react-router-dom";

import { assets } from "../../assets/assets";
import { IoIosSend } from "react-icons/io";

import { FaInstagram, FaRegHeart } from "react-icons/fa";
import { MdOutlineMail } from "react-icons/md";
import { FaWhatsapp } from "react-icons/fa6";

const Contact = () => {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    message: "",
  });

  const [showPopup, setShowPopup] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();

    console.log(formData);
    setShowPopup(true);
  };

  const handleClosePopup = () => {
    setShowPopup(false);
    setFormData({
      name: "",
      email: "",
      message: "",
    });
  };

  return (
    <div>

      {/* Page Heading */}
      <div className="p-10 text-center">

        <h1 className="text-2xl text-[#C9828F] font-semibold max-[930px]:text-xl">
          ♡ Stay Cozy
        </h1>

        <p className="text-3xl text-[#4A3835] font-semibold py-5 font-[Allura] md:text-5xl max-[930px]:text-3xl">
          We'd Love to Hear From You!
        </p>

        <p className="text-sm leading-7 text-[#746966] max-w-2xl mx-auto">
          Have a question about our handmade creations, a special request,
          or simply want to say hello? Send us a little message.
          We're always happy to connect with you!
        </p>

      </div>

      {/* Contact Section */}
      <div className="gap-10 flex flex-wrap justify-center max-[930px]:gap-5">

        {/* Contact Information */}
        <div
          style={{
            backgroundImage: `url(${assets.wallpaper_8})`,
            backgroundSize: "cover",
            backgroundPosition: "center",
          }}
          className="shadow-md w-96 rounded-2xl p-6 mb-15 max-[930px]:w-90 max-[824px]:mb-0 max-[824px]:w-96"
        >

          <h1 className="text-3xl font-bold text-[#4A3835]">
            Let's Connect ♡
          </h1>

          <p className="text-sm text-[#4A3835] mt-3 leading-6">
            Every lovely connection starts with a little hello.
            We're here to help make your CuddleLoops experience special.
          </p>

          {/* Email */}
          <div className="flex items-start gap-3 mt-7">

            <MdOutlineMail className="mt-1 text-xl text-[#9F5B69]" />

            <div>
              <h5 className="font-medium text-[#4A3835]">
                Email Us
              </h5>

              <p className="text-sm text-[#746966] mt-1">
                hello@cuddleloops.com
              </p>
            </div>

          </div>

          {/* Brand */}
          <div className="flex items-start gap-3 mt-6">

            <FaRegHeart className="mt-1 text-xl text-[#9F5B69]" />

            <div>
              <h5 className="font-medium text-[#4A3835]">
                Handmade with Love
              </h5>

              <p className="text-sm text-[#746966] mt-1">
                Every stitch tells a little story. ♡
              </p>
            </div>

          </div>

          {/* Location */}
          <div className="flex items-start gap-3 mt-6">

            <span className="text-xl text-[#9F5B69]">
              ♡
            </span>

            <div>
              <h5 className="font-medium text-[#4A3835]">
                Our Home
              </h5>

              <p className="text-sm text-[#746966] mt-1">
                India 🇮🇳
              </p>
            </div>

          </div>

          {/* Social Links */}
          <h1 className="text-[#4A3835] font-bold text-xl pt-10">
            Follow Our Little World
          </h1>

          <div className="flex items-center gap-3 mt-6">

            <Link
              to="#"
              aria-label="Instagram"
              className="w-11 h-11 flex items-center justify-center rounded-full bg-white border border-[#F1E1DB] text-[#9F5B69] text-xl shadow-sm transition-all duration-300 hover:-translate-y-1 hover:bg-[#9F5B69] hover:text-white"
            >
              <FaInstagram />
            </Link>

            <Link
              to="mailto:hello@cuddleloops.com"
              aria-label="Email"
              className="w-11 h-11 flex items-center justify-center rounded-full bg-white border border-[#F1E1DB] text-[#9F5B69] text-xl shadow-sm transition-all duration-300 hover:-translate-y-1 hover:bg-[#9F5B69] hover:text-white"
            >
              <MdOutlineMail />
            </Link>

            <Link
              to="#"
              aria-label="WhatsApp"
              className="w-11 h-11 flex items-center justify-center rounded-full bg-white border border-[#F1E1DB] text-[#9F5B69] text-xl shadow-sm transition-all duration-300 hover:-translate-y-1 hover:bg-[#9F5B69] hover:text-white"
            >
              <FaWhatsapp />
            </Link>

          </div>

        </div>

        {/* Contact Form */}
        <form
          onSubmit={handleSubmit}
          className="w-full max-w-md"
        >

          <div className="shadow-md rounded-2xl p-6 mb-15 mx-auto border border-[#F1E1DB] bg-white">

            <h1 className="text-3xl font-bold text-[#4A3835] max-[930px]:text-2xl">
              Send Us a Message ♡
            </h1>

            <p className="text-sm text-[#C9828F] mb-6 mt-2">
              A question, an idea, or a special request? We're listening!
            </p>

            {/* Name */}
            <div className="flex flex-col mb-5">

              <label
                htmlFor="name"
                className="text-sm font-medium text-[#4A3835] mb-2"
              >
                Your Name
              </label>

              <input
                type="text"
                id="name"
                name="name"
                placeholder="Enter your name"
                value={formData.name}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    name: e.target.value,
                  })
                }
                required
                className="bg-[#FFF9F6] border border-[#F1E1DB] p-3 rounded-lg text-[#4A3835] outline-none focus:border-[#C9828F] focus:ring-2 focus:ring-[#F5E3E6] transition"
              />

            </div>

            {/* Email */}
            <div className="flex flex-col mb-5">

              <label
                htmlFor="email"
                className="text-sm font-medium text-[#4A3835] mb-2"
              >
                Email Address
              </label>

              <input
                type="email"
                id="email"
                name="email"
                placeholder="Enter your email"
                value={formData.email}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    email: e.target.value,
                  })
                }
                required
                className="bg-[#FFF9F6] border border-[#F1E1DB] p-3 rounded-lg text-[#4A3835] outline-none focus:border-[#C9828F] focus:ring-2 focus:ring-[#F5E3E6] transition"
              />

            </div>

            {/* Message */}
            <div className="flex flex-col mb-6">

              <label
                htmlFor="message"
                className="text-sm font-medium text-[#4A3835] mb-2"
              >
                Your Message
              </label>

              <textarea
                id="message"
                name="message"
                rows="5"
                placeholder="Write your message here..."
                value={formData.message}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    message: e.target.value,
                  })
                }
                required
                className="bg-[#FFF9F6] border border-[#F1E1DB] p-3 rounded-lg text-[#4A3835] outline-none resize-none focus:border-[#C9828F] focus:ring-2 focus:ring-[#F5E3E6] transition"
              />

            </div>

            {/* Submit Button */}
            <button
              type="submit"
              className="group flex items-center justify-center gap-2 w-full bg-[#9F5B69] text-white rounded-full px-6 py-3 font-semibold shadow-sm transition-all duration-300 hover:bg-[#854956] hover:-translate-y-0.5 hover:shadow-md"
            >
              Send Message

              <IoIosSend className="text-xl transition-transform duration-300 group-hover:translate-x-1" />
            </button>

          </div>

        </form>

      </div>

      {/* Success Popup */}
      {showPopup && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 px-4">

          <div
            style={{
              backgroundImage: `url(${assets.wallpaper_2})`,
              backgroundSize: "cover",
              backgroundPosition: "center",
            }}
            className="w-full max-w-md rounded-2xl p-10 text-center shadow-xl border border-[#F1E1DB]"
          >

            <div className="w-16 h-16 rounded-full bg-white flex items-center justify-center mx-auto mb-5">
              <FaRegHeart className="text-3xl text-[#B84F70]" />
            </div>

            <h1 className="text-[#B84F70] text-2xl font-semibold">
              Thank You for Reaching Out! ♡
            </h1>

            <p className="text-[#4A3835] text-3xl py-8 font-[Allura]">
              Thank you for connecting with CuddleLoops.
              Your message means a lot to us!
            </p>

            <button
              onClick={handleClosePopup}
              className="bg-[#9F5B69] text-white rounded-full px-8 py-2.5 font-medium hover:bg-[#854956] transition-all duration-300 hover:-translate-y-0.5 shadow-sm"
            >
              Okay ♡
            </button>

          </div>

        </div>
      )}

      {/* Bottom Brand Message */}
      <div className="text-center mt-8 mb-10">
        <p className="text-[#C9828F] font-[Allura] text-3xl">
          Little loops, lots of love. ♡
        </p>

        <p className="text-sm text-[#746966] mt-2">
          With love, CuddleLoops
        </p>
      </div>

    </div>
  );
};

export default Contact;