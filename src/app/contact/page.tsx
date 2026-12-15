"use client";

import React, { useRef } from "react";
import emailjs from "@emailjs/browser";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import toast from "react-hot-toast";
export default function Contact() {
  const form = useRef<HTMLFormElement | null>(null);

  const sendEmail = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (form.current !== null) {
      emailjs
        .sendForm(
          "gmail_service",
          "default_template",
          form.current,
          "PxL-DIuFVq2aFXrhE",
        )
        .then(
          (result) => {
            toast.success("Email sent successfully!");
          },
          (error) => {
            console.log(error);
            alert("Something went wrong. Please try again.");
          },
        );
    } else {
      console.error("Form reference is null");
    }
  };

  return (
    <div className="relative flex min-h-screen flex-col">
      <div className="pointer-events-none absolute inset-x-0 top-0 h-[600px] bg-glow" />
      <div className="relative flex flex-1 flex-col">
        <Navbar />
        <div className="container mx-auto max-w-4xl py-20 sm:px-16">
          <div className="flex justify-center">
            <div className="mx-10">
              <div className="mx-auto text-center">
                <h1 className="text-gradient text-4xl font-bold tracking-[-0.03em]">
                  Contact Us
                </h1>
                <p className="mt-2 text-fg-muted">
                  Questions, feedback or feature requests. We read everything.
                </p>
              </div>

              <form
                ref={form}
                onSubmit={sendEmail}
                className="card mt-10 space-y-3 p-6 md:w-[500px]"
              >
                <input
                  className="input"
                  placeholder="Name"
                  required
                  type="text"
                  name="user_name"
                />
                <input
                  className="input"
                  placeholder="Email"
                  required
                  type="email"
                  name="user_email"
                />
                <textarea
                  className="input h-40 resize-none"
                  name="message"
                  placeholder="How can we help?"
                  required
                />
                <button
                  type="submit"
                  value="Send"
                  className="btn-primary h-10 w-full"
                >
                  Send message
                </button>
              </form>
            </div>
          </div>
        </div>
        <div className="mt-auto border-t border-line/[0.06]">
          <Footer />
        </div>
      </div>
    </div>
  );
}
