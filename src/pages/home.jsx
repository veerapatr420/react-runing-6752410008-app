import React from "react";
import run from "../assets/img/run.jpg";
import { Link } from "react-router-dom";
export default function Home() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100 ">
      <div className="w-10/12 md:w-6/12 border border-gray-500 p-6 shadow-lg rounded-lg bg-white">
        <img src={run} alt="Running" className="block mx-auto w-50" />
        <h1 className="text-3xl font-bold mb-4 mt-6 text-center text-blue-500 ">
          Welcome to My Running App!
        </h1>
        <p className="text-gray-700 text-center">
          Your personal Running record keeper.
        </p>
        <p className="text-gray-700 text-center">
          You can create and updates your running records.
        </p>
        <Link to="/showallmyrun">
        <button
          className="w-full bg-blue-700 p-3 rounded-md text-white mt-5 hover:bg-blue-800 cursor-pointer"
        >
          เข้าสู่หน้าข้อมูลการวิ่งของฉัน
        </button>
        </Link>
      </div>
    </div>
  );
}
