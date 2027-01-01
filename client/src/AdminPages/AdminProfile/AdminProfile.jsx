import { useState } from "react";
import {
  MdEdit,
  MdPerson,
} from "react-icons/md";

const AdminProfile = () => {
  const [isEdit, setIsEdit] = useState(false);

  const [admin, setAdmin] = useState({
    name: "Admin",
    email: "admin@cuddleloops.com",
    role: "Administrator",
  });

  const handleChange = (e) => {
    setAdmin({
      ...admin,
      [e.target.name]: e.target.value,
    });
  };

  return (
    <div
      className="
        min-h-screen ml-64 px-10 py-12
        max-lg:ml-20 max-lg:px-6
        max-sm:ml-[68px] max-sm:px-3
        max-sm:py-6
      "
    >
      {/* Header */}
      <div className="pb-6">
        <h1 className="text-3xl font-semibold text-[#4A3835] max-md:text-2xl">
          Admin Profile
        </h1>

        <p className="text-lg text-[#9F5B69] mt-1 max-md:text-base">
          Manage your account information.
        </p>
      </div>

      {/* Profile Card */}
      <div
        className="
          bg-white p-8 rounded-2xl shadow-sm
          border border-[#F5E3E6]
          max-md:p-5 max-sm:p-4
        "
      >
        {/* Profile Header */}
        <div className="flex items-center gap-4 max-sm:flex-col max-sm:items-start">
          <div
            className="
              bg-[#F5E3E6] h-[72px] w-[72px]
              min-w-[72px] rounded-full
              flex justify-center items-center
            "
          >
            <MdPerson size={35} className="text-[#9F5B69]" />
          </div>

          <div className="min-w-0">
            <h2 className="text-xl font-semibold text-[#4A3835] break-words">
              {admin.name}
            </h2>

            <p className="text-gray-500">{admin.role}</p>
          </div>

          <button
            onClick={() => setIsEdit(true)}
            className="
              flex gap-2 bg-[#FFF8F4] items-center
              justify-center p-2.5 rounded-lg
              ml-auto text-[#9F5B69]
              border border-[#9F5B69] shadow-sm
              hover:shadow-lg transition-all duration-300
              max-sm:ml-0 max-sm:w-full
            "
          >
            <MdEdit className="text-[#9F5B69]" />
            Edit Profile
          </button>
        </div>

        <hr className="my-6 border-[#F5E3E6]" />

        {/* Profile Details */}
        <div className="space-y-5">
          <div>
            <label className="block text-gray-600 mb-2">
              Full Name
            </label>

            <input
              name="name"
              value={admin.name}
              onChange={handleChange}
              disabled={!isEdit}
              className="
                w-full border border-[#F5E3E6]
                rounded-lg p-3 outline-none
                focus:border-[#9F5B69]
                disabled:bg-gray-50
              "
            />
          </div>

          <div>
            <label className="block text-gray-600 mb-2">
              Email Address
            </label>

            <input
              name="email"
              type="email"
              value={admin.email}
              onChange={handleChange}
              disabled={!isEdit}
              className="
                w-full border border-[#F5E3E6]
                rounded-lg p-3 outline-none
                focus:border-[#9F5B69]
                disabled:bg-gray-50
              "
            />
          </div>

          <div>
            <label className="block text-gray-600 mb-2">
              Account Role
            </label>

            <input
              value={admin.role}
              disabled
              className="
                w-full border border-[#F5E3E6]
                rounded-lg p-3 disabled:bg-gray-50
              "
            />
          </div>
        </div>

        {/* Action Buttons */}
        {isEdit && (
          <div className="pt-6 flex gap-3 justify-end max-sm:flex-col-reverse">
            <button
              onClick={() => setIsEdit(false)}
              className="
                bg-[#FFF8F4] px-5 py-2.5
                rounded-lg text-[#9F5B69]
                border border-[#9F5B69]
                shadow-sm hover:shadow-lg
                transition-all duration-300
                max-sm:w-full
              "
            >
              Cancel
            </button>

            <button
              onClick={() => setIsEdit(false)}
              className="
                bg-[#9F5B69] px-5 py-2.5
                rounded-lg text-white shadow-sm
                hover:shadow-lg transition-all duration-300
                max-sm:w-full
              "
            >
              Save Changes
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminProfile;