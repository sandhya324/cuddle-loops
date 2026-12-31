import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, UserRound, Mail, Phone, CalendarDays } from "lucide-react";

import { getProfile } from "../../api";

function Profile() {
    const navigate = useNavigate();

    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        async function loadProfile() {
            try {
                const data = await getProfile();
                setUser(data);
            } catch (err) {
                setError(err.message);
            } finally {
                setLoading(false);
            }
        }

        loadProfile();
    }, []);

    // Back to Dashboard Button
    const DashboardButton = () => (
        <button
            onClick={() => navigate("/user-dashboard")}
            className="group inline-flex items-center gap-2.5 px-5 py-2.5 rounded-full bg-white border border-[#C9828F] text-[#9F5B69] font-medium text-sm shadow-sm hover:bg-[#9F5B69] hover:text-white hover:shadow-md hover:-translate-y-0.5 transition-all duration-300 mb-8"
        >
            <ArrowLeft
                size={18}
                className="transition-transform duration-300 group-hover:-translate-x-1"
            />
            Back to Dashboard
        </button>
    );

    if (loading) {
        return (
            <div className="min-h-screen px-4 py-12 sm:px-6">
                <div className="max-w-3xl mx-auto">
                    <DashboardButton />

                    <div className="flex items-center justify-center py-20">
                        <p className="text-[#9F5B69] text-lg font-medium animate-pulse">
                            Loading your profile...
                        </p>
                    </div>
                </div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="min-h-screen px-4 py-12 sm:px-6">
                <div className="max-w-3xl mx-auto">
                    <DashboardButton />

                    <div className="flex items-center justify-center py-20">
                        <p className="bg-white text-red-600 px-6 py-4 rounded-xl shadow-sm border border-red-100">
                            Error: {error}
                        </p>
                    </div>
                </div>
            </div>
        );
    }

    if (!user) {
        return (
            <div className="min-h-screen px-4 py-12 sm:px-6">
                <div className="max-w-3xl mx-auto">
                    <DashboardButton />

                    <div className="flex items-center justify-center py-20">
                        <p className="text-[#746966] text-lg">
                            Please login to view your profile.
                        </p>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen px-4 py-12 sm:px-6">

            <div className="max-w-3xl mx-auto">

                {/* Back to Dashboard */}
                <DashboardButton />

                {/* Page Heading */}
                <div className="text-center mb-10">

                    <p className="text-sm uppercase tracking-[0.25em] text-[#C9828F] font-medium mb-3">
                        A Little About You ♡
                    </p>

                    <h1 className="text-3xl sm:text-4xl font-semibold text-[#4A3835]">
                        My Profile
                    </h1>

                    <p className="text-[#746966] mt-3">
                        Your CuddleLoops account, all in one place.
                    </p>

                </div>

                {/* Profile Card */}
                <div className="bg-white rounded-2xl shadow-md overflow-hidden border border-[#F1E1DB]">

                    {/* Card Header */}
                    <div className="bg-gradient-to-r from-[#F5E3E6] to-[#FFF9F6] px-6 py-10 text-center">

                        <div className="w-24 h-24 mx-auto rounded-full bg-white border-4 border-white shadow-md flex items-center justify-center">

                            <span className="text-4xl font-semibold text-[#B84F70]">
                                {user.name?.charAt(0).toUpperCase()}
                            </span>

                        </div>

                        <h2 className="text-2xl font-semibold text-[#4A3835] mt-4">
                            {user.name}
                        </h2>

                        <p className="text-[#746966] text-sm mt-1">
                            {user.email}
                        </p>

                        <p className="text-[#9F5B69] text-sm mt-3 italic">
                            A valued part of our little handmade family ♡
                        </p>

                    </div>

                    {/* Profile Details */}
                    <div className="p-6 sm:p-8 space-y-6">

                        <h3 className="text-lg font-semibold text-[#4A3835] flex items-center gap-2">
                            <UserRound size={20} className="text-[#B84F70]" />
                            Personal Information
                        </h3>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">

                            {/* Name */}
                            <div>
                                <p className="text-sm text-[#9F5B69] font-medium mb-2">
                                    Full Name
                                </p>

                                <p className="text-[#4A3835] font-medium">
                                    {user.name}
                                </p>
                            </div>

                            {/* Email */}
                            <div>
                                <p className="text-sm text-[#9F5B69] font-medium mb-2 flex items-center gap-2">
                                    <Mail size={15} />
                                    Email Address
                                </p>

                                <p className="text-[#4A3835] font-medium break-all">
                                    {user.email}
                                </p>
                            </div>

                            {/* Phone */}
                            <div>
                                <p className="text-sm text-[#9F5B69] font-medium mb-2 flex items-center gap-2">
                                    <Phone size={15} />
                                    Phone Number
                                </p>

                                <p className="text-[#4A3835] font-medium">
                                    {user.phone || "Not added"}
                                </p>
                            </div>

                            {/* Role */}
                            <div>
                                <p className="text-sm text-[#9F5B69] font-medium mb-2">
                                    Account Type
                                </p>

                                <span className="inline-block bg-[#F5E3E6] text-[#9F5B69] px-4 py-1 rounded-full text-sm font-medium capitalize">
                                    {user.role}
                                </span>
                            </div>

                        </div>

                        {/* Divider */}
                        <div className="border-t border-[#F1E1DB]"></div>

                        {/* Member Since */}
                        <div>
                            <p className="text-sm text-[#9F5B69] font-medium mb-2 flex items-center gap-2">
                                <CalendarDays size={16} />
                                Member Since
                            </p>

                            <p className="text-[#4A3835] font-medium">
                                {user.createdAt
                                    ? new Date(user.createdAt).toLocaleDateString("en-IN", {
                                        day: "numeric",
                                        month: "long",
                                        year: "numeric",
                                    })
                                    : "Not available"}
                            </p>
                        </div>

                    </div>

                </div>

                {/* Bottom Brand Message */}
                <div className="text-center mt-10">
                    <p className="text-[#C9828F] font-[Allura] text-3xl">
                        Little loops, lots of love. ♡
                    </p>

                    <p className="text-sm text-[#746966] mt-2">
                        With love, CuddleLoops
                    </p>
                </div>

            </div>

        </div>
    );
}

export default Profile;