"use client";
import Header from "@/app/components/Header";
import { useState } from "react";
import { db } from "@/lib/firebase";
import { deleteUser, updateProfile } from "firebase/auth";
import { deleteDoc, doc, updateDoc } from "firebase/firestore";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { timeSince } from "@/app/utils/dateUtils";
import { getUserBadge } from "@/app/utils/badgeUtils";
import ProBadge from "@/app/components/ProBadge";
import Link from "next/link";
import Modal from "@/app/components/Modal";
import PencilIcon from "@/app/assets/icons/settings/PencilIcon";
import toast from "react-hot-toast";
import { useUserData } from "@/app/hooks/useUserData";
import { signOutUser } from "@/lib/auth";
import { FREE_ITEM_LIMIT } from "@/app/constants";

export default function Settings() {
  const { user, userData, isPro } = useUserData();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [deleteInput, setDeleteInput] = useState("");
  const [isUpdating, setIsUpdating] = useState(false);
  const [newDisplayName, setNewDisplayName] = useState("");
  const [isEditingName, setIsEditingName] = useState(false);
  const router = useRouter();

  const userBadge = getUserBadge(userData?.createdAt);
  const itemCount = userData?.products?.length ?? 0;
  const atItemLimit = itemCount >= FREE_ITEM_LIMIT;

  const handleDeleteAccount = async () => {
    if (!user) return;
    try {
      await deleteDoc(doc(db, "users", user.uid));
      await deleteUser(user);
      router.push("/");
    } catch (error) {
      console.error("Error deleting user:", error);
      toast.error("Couldn't delete your account. Try signing in again first.");
    }
  };

  const handleLogout = async () => {
    try {
      await signOutUser();
      router.push("/");
    } catch (error) {
      console.error("Error logging out:", error);
    }
  };

  const handleNameChange = async () => {
    if (!user || !newDisplayName.trim()) return;

    setIsUpdating(true);
    try {
      await updateProfile(user, { displayName: newDisplayName });
      await updateDoc(doc(db, "users", user.uid), {
        displayName: newDisplayName,
      });
      // Firebase doesn't notify listeners about profile changes, so reload to pick it up.
      window.location.reload();
    } catch (error) {
      console.error("Error updating display name:", error);
    } finally {
      setIsUpdating(false);
    }
  };

  const openModal = () => setIsModalOpen(true);
  const closeModal = () => {
    setIsModalOpen(false);
    setDeleteInput("");
  };

  const handleManageSubscription = async () => {
    if (!user) {
      toast.error("Please sign in to manage your subscription");
      return;
    }

    try {
      const token = await user.getIdToken();
      const response = await fetch("/api/create-portal-session", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ token }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Failed to create portal session");
      }

      window.location.href = data.url;
    } catch (error) {
      console.error("Error opening billing portal:", error);
      toast.error("Something went wrong");
    }
  };

  return (
    <>
      <Header
        pageTitle="Settings"
        description="Manage your profile and subscription."
      />
      <div className="mx-8 my-8">
        {user && userData ? (
          <div className="card max-w-3xl p-6">
            <h2 className="mb-6 font-semibold text-slate-900">Profile</h2>

            {/* Content Section */}
            <div className="space-y-6">
              {/* Profile Picture and Name */}
              <div className="flex items-start space-x-8">
                <div className="relative w-24 h-24 flex-shrink-0">
                  <Image
                    src={user.photoURL ?? ""}
                    alt="Profile Picture"
                    width={128}
                    height={128}
                    className="rounded-full object-cover w-24 h-24"
                    priority
                  />
                  {!user.photoURL && (
                    <div className="absolute inset-0 bg-gray-200 rounded-full flex items-center justify-center">
                      <span className="text-4xl font-semibold text-gray-600">
                        {user.displayName
                          ?.split(" ")
                          .map((n) => n[0])
                          .join("")}
                      </span>
                    </div>
                  )}
                </div>
                <div className="pt-2">
                  <div className="flex items-center">
                    <h2 className="text-xl font-semibold">
                      {user.displayName}
                    </h2>
                    <div className="badge-container group relative">
                      <span className={`${userBadge.badgeClass} text-[10px]`}>
                        {userBadge.name}
                      </span>
                      <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 px-3 py-1 bg-gray-900 text-white text-sm rounded-lg opacity-0 group-hover:opacity-100 transition-opacity duration-200 whitespace-nowrap z-10">
                        {userBadge.description}
                      </div>
                    </div>
                  </div>
                  <p className="text-sm text-gray-500 mt-1">{user.email}</p>
                </div>
              </div>

              {/* Name Input */}
              <div className="space-y-2">
                <div className="flex items-center">
                  <label className="text-sm font-medium text-gray-700">
                    Name
                  </label>
                  {!isEditingName && (
                    <button
                      onClick={() => setIsEditingName(true)}
                      className="ml-2"
                    >
                      <PencilIcon />
                    </button>
                  )}
                </div>
                {isEditingName ? (
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={newDisplayName}
                      onChange={(e) => setNewDisplayName(e.target.value)}
                      placeholder={user.displayName ?? ""}
                      disabled={isUpdating}
                      className="input flex-1"
                    />
                    <button
                      onClick={() => {
                        handleNameChange();
                        setIsEditingName(false);
                      }}
                      disabled={isUpdating || !newDisplayName.trim()}
                      className="btn-primary"
                    >
                      {isUpdating ? "Saving..." : "Save"}
                    </button>
                    <button
                      onClick={() => {
                        setIsEditingName(false);
                        setNewDisplayName("");
                      }}
                      className="btn-secondary"
                    >
                      Cancel
                    </button>
                  </div>
                ) : (
                  <p className="px-3 py-2 text-gray-700">{user.displayName}</p>
                )}
              </div>

              {/* Account Creation Date */}
              <div className="flex items-center space-x-2 text-sm text-gray-500">
                <svg
                  className="w-4 h-4"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
                  />
                </svg>
                <span>
                  Account created{" "}
                  {userData.createdAt
                    ? timeSince(userData.createdAt)
                    : "unknown"}
                </span>
              </div>

              {/* Subscription Section */}
              <div className="border-t pt-6 mt-6">
                <h3 className="mb-4 font-semibold text-slate-900">
                  Subscription
                </h3>
                <div className="space-y-4 rounded-xl border border-gray-200 bg-gray-50 p-5">
                  {isPro ? (
                    <>
                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-3">
                          <ProBadge size="lg" />
                          <span className="text-gray-600 text-wrap">
                            You&apos;re currently on the Pro plan
                          </span>
                        </div>
                      </div>
                      <p className="text-sm text-gray-500 text-wrap">
                        Enjoy unlimited inventory items and all premium
                        features.
                      </p>
                      <button
                        onClick={handleManageSubscription}
                        className="btn-secondary"
                      >
                        Manage Subscription
                      </button>
                    </>
                  ) : (
                    <>
                      <div className="flex items-center justify-between flex-wrap gap-2">
                        <span className="text-gray-600">Free Plan</span>
                        <span
                          className={`text-sm ${
                            atItemLimit
                              ? "text-red-500 font-medium"
                              : "text-gray-500"
                          }`}
                        >
                          {itemCount}/{FREE_ITEM_LIMIT} items used
                        </span>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-2">
                        <div
                          className={`h-2 rounded-full transition-all duration-300 ${
                            atItemLimit ? "bg-red-500" : "bg-purple-500"
                          }`}
                          style={{
                            width: `${Math.min(
                              (itemCount / FREE_ITEM_LIMIT) * 100,
                              100,
                            )}%`,
                          }}
                        />
                      </div>
                      {atItemLimit && (
                        <p className="text-sm text-wrap text-red-500 font-medium break-words">
                          You&apos;ve reached the free plan limit. Upgrade to
                          Pro for unlimited items!
                        </p>
                      )}
                      <p className="text-sm text-wrap text-gray-500 break-words">
                        Upgrade to Pro for unlimited inventory items and premium
                        features.
                      </p>
                      <Link href="/upgrade" className="btn-primary">
                        Upgrade to Pro
                      </Link>
                    </>
                  )}
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex flex-wrap justify-start gap-2 border-t border-gray-100 pt-6">
                <button onClick={handleLogout} className="btn-secondary">
                  Logout
                </button>
                <button
                  onClick={openModal}
                  className="btn-ghost text-red-600 hover:bg-red-50 hover:text-red-700"
                >
                  Delete Account
                </button>
              </div>
            </div>
          </div>
        ) : null}
      </div>

      {isModalOpen && (
        <Modal onClose={closeModal}>
          <div className="p-6 pr-12">
            <h2 className="text-lg font-bold text-slate-900">
              Delete your account?
            </h2>
            <p className="mt-2 text-sm text-gray-600 text-wrap">
              This permanently deletes your account and inventory. Type{" "}
              <strong>delete</strong> to confirm.
            </p>
            <input
              type="text"
              aria-label="Type delete to confirm"
              value={deleteInput}
              onChange={(e) => setDeleteInput(e.target.value)}
              className="input mt-4"
              autoFocus
            />
          </div>
          <div className="flex justify-end gap-2 rounded-b-xl border-t border-gray-100 bg-gray-50 px-6 py-4">
            <button onClick={closeModal} className="btn-secondary">
              Cancel
            </button>
            <button
              onClick={handleDeleteAccount}
              disabled={deleteInput !== "delete"}
              className="btn-danger"
            >
              Delete Account
            </button>
          </div>
        </Modal>
      )}
    </>
  );
}
