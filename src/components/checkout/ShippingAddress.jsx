import { useState } from "react";
import { MapPin, Heart, Truck, PackageCheck } from "lucide-react";

const ShippingAddress = ({ onContinue }) => {
  const [address, setAddress] = useState({
    fullName: "",
    phone: "",
    email: "",
    house: "",
    street: "",
    landmark: "",
    city: "",
    state: "",
    pincode: "",
    addressType: "Home",
  });

  const [error, setError] = useState("");

  // Update form fields
  const handleChange = (e) => {
    const { name, value } = e.target;

    setAddress((prev) => ({
      ...prev,
      [name]: value,
    }));

    setError("");
  };

  // Handle form submission
  const handleSubmit = (e) => {
    e.preventDefault();

    // Validate phone number
    if (!/^[6-9]\d{9}$/.test(address.phone)) {
      setError(
        "Please enter a valid 10-digit mobile number starting with 6-9."
      );
      return;
    }

    // Validate PIN code
    if (!/^\d{6}$/.test(address.pincode)) {
      setError("Please enter a valid 6-digit PIN code.");
      return;
    }

    setError("");

    // Pass address data to parent component
    onContinue(address);
  };

  const inputClass =
    "w-full border border-[#E8D5D4] rounded-xl p-3 outline-none bg-[#FFFCFA] text-[#4A3835] placeholder:text-[#B7A5A0] focus:border-[#C9828F] focus:ring-2 focus:ring-[#F5E3E6] transition-all duration-300";

  const labelClass =
    "block mb-2 text-sm font-medium text-[#4A3835]";

  return (
    <div className="min-h-screen  py-5 px-4">

      <div className="max-w-2xl mx-auto">

        {/* Page Heading */}

        <div className="text-center mb-8">

          <div className="flex justify-center mb-3">
            <div className="bg-[#FFF8F4] p-4 rounded-full">
              <Truck size={30} className="text-[#9F5B69]" />
            </div>
          </div>

          <p className="text-[#C9828F] text-sm font-medium tracking-[0.2em] uppercase mb-2">
            Almost there, lovely!
          </p>

          <h1 className="text-3xl md:text-4xl font-semibold text-[#4A3835]">
            Shipping Details
          </h1>

          <p className="text-[#746966] mt-3">
            Where should we send your little bundle of happiness?
          </p>

        </div>

        {/* Shipping Form Card */}

        <div className="bg-white p-6 md:p-9 rounded-3xl shadow-sm border border-[#F1E1DB]">

          {/* Form Header */}

          <div className="flex items-center gap-3 mb-7 pb-5 border-b border-dashed border-[#D8C9BE]">

            <div className="bg-[#F5E3E6] p-3 rounded-xl">
              <MapPin size={23} className="text-[#9F5B69]" />
            </div>

            <div>
              <h2 className="text-xl font-semibold text-[#4A3835]">
                Delivery Address
              </h2>

              <p className="text-sm text-[#746966] mt-1">
                Please provide your delivery information.
              </p>
            </div>

          </div>

          <form onSubmit={handleSubmit} className="space-y-5">

            {/* Full Name */}

            <div>
              <label className={labelClass}>
                Full Name *
              </label>

              <input
                type="text"
                name="fullName"
                value={address.fullName}
                onChange={handleChange}
                placeholder="Enter your full name"
                required
                className={inputClass}
              />
            </div>

            {/* Phone Number */}

            <div>
              <label className={labelClass}>
                Mobile Number *
              </label>

              <input
                type="tel"
                name="phone"
                value={address.phone}
                onChange={handleChange}
                placeholder="10-digit mobile number"
                maxLength={10}
                required
                className={inputClass}
              />
            </div>

            {/* Email */}

            <div>
              <label className={labelClass}>
                Email Address *
              </label>

              <input
                type="email"
                name="email"
                value={address.email}
                onChange={handleChange}
                placeholder="Enter your email address"
                required
                className={inputClass}
              />
            </div>

            {/* House / Building */}

            <div>
              <label className={labelClass}>
                House / Flat / Building *
              </label>

              <input
                type="text"
                name="house"
                value={address.house}
                onChange={handleChange}
                placeholder="House number or building name"
                required
                className={inputClass}
              />
            </div>

            {/* Street */}

            <div>
              <label className={labelClass}>
                Street / Area *
              </label>

              <input
                type="text"
                name="street"
                value={address.street}
                onChange={handleChange}
                placeholder="Enter your street or area"
                required
                className={inputClass}
              />
            </div>

            {/* Landmark */}

            <div>
              <label className={labelClass}>
                Landmark
                <span className="text-[#A99A95] font-normal">
                  {" "}(Optional)
                </span>
              </label>

              <input
                type="text"
                name="landmark"
                value={address.landmark}
                onChange={handleChange}
                placeholder="Nearby landmark"
                className={inputClass}
              />
            </div>

            {/* City and State */}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">

              <div>
                <label className={labelClass}>
                  City *
                </label>

                <input
                  type="text"
                  name="city"
                  value={address.city}
                  onChange={handleChange}
                  placeholder="Enter city"
                  required
                  className={inputClass}
                />
              </div>

              <div>
                <label className={labelClass}>
                  State *
                </label>

                <input
                  type="text"
                  name="state"
                  value={address.state}
                  onChange={handleChange}
                  placeholder="Enter state"
                  required
                  className={inputClass}
                />
              </div>

            </div>

            {/* PIN Code */}

            <div>
              <label className={labelClass}>
                PIN Code *
              </label>

              <input
                type="text"
                name="pincode"
                value={address.pincode}
                onChange={handleChange}
                placeholder="6-digit PIN code"
                maxLength={6}
                required
                className={inputClass}
              />
            </div>

            {/* Address Type */}

            <div>
              <label className={labelClass}>
                Address Type
              </label>

              <select
                name="addressType"
                value={address.addressType}
                onChange={handleChange}
                className={inputClass}
              >
                <option value="Home">Home</option>
                <option value="Work">Work</option>
                <option value="Other">Other</option>
              </select>
            </div>

            {/* Error Message */}

            {error && (
              <div className="bg-red-50 border border-red-200 text-red-600 text-sm p-3 rounded-xl">
                {error}
              </div>
            )}

            {/* Submit Button */}

            <button
              type="submit"
              className="w-full flex items-center justify-center gap-2 bg-[#9F5B69] text-white py-3.5 rounded-xl font-medium hover:bg-[#B84F70] hover:-translate-y-0.5 transition-all duration-300 shadow-sm"
            >
              Continue to Order Summary
              <PackageCheck size={19} />
            </button>

          </form>

          {/* Bottom Note */}

          <div className="flex items-center justify-center gap-2 mt-6 text-sm text-[#9F5B69]">

            <Heart size={16} />

            <p>
              Your handmade happiness is on its way!
            </p>

          </div>

        </div>

        {/* Brand Footer */}

        <div className="text-center mt-7">

          <p className="text-[#B0886A] font-[Allura] text-2xl">
            Little loops, lots of love. ♡
          </p>

          <p className="text-xs text-[#746966] mt-2">
            Thank you for shopping with CuddleLoops.
          </p>

        </div>

      </div>
    </div>
  );
};

export default ShippingAddress;