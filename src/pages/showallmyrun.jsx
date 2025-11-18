import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { FaRunning } from "react-icons/fa";
import { supabase } from "../lib/supabaseClient";
import Swal from "sweetalert2";

export default function ShowAllMyRuns() {
  const [runs, setRuns] = useState([]);

  useEffect(() => {
    console.log("ShowAllMyRuns mounted — fetching runs");
    const fetchRuns = async () => {
      try {
        const { data, error } = await supabase
          .from("myrun_tb")
          .select("*")
          .order("created_at", { ascending: false });

        if (error) throw error;
        setRuns(data || []);
        console.log("fetched runs:", data);
      } catch (ex) {
        console.error("Error fetching runs:", ex);
        Swal.fire({
          icon: "error",
          title: "เกิดข้อผิดพลาด",
          text:
            "เกิดข้อผิดพลาดในการดึงข้อมูลการวิ่ง กรุณาลองอีกครั้ง: " +
            (ex?.message || ex),
          confirmButtonText: "ตกลง",
        });
      }
    };
    fetchRuns();
  }, []);

  // ฟังก์ชันสำหรับลบข้อมูล
  const handleDelete = async (id, imageUrl) => {
    Swal.fire({
      title: "คุณแน่ใจหรือไม่?",
      text: "คุณต้องการลบข้อมูลการวิ่งนี้ใช่หรือไม่?",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#d33",
      cancelButtonColor: "#3085d6",
      confirmButtonText: "ใช่, ลบเลย!",
      cancelButtonText: "ยกเลิก",
    }).then(async (result) => {
      if (result.isConfirmed) {
        try {
          // 1. ลบรูปภาพออกจาก Supabase Storage (ถ้ามี)
          if (imageUrl && imageUrl.includes("myrun_bk")) {
            const fileName = imageUrl.split("/").pop();
            const { error: storageError } = await supabase.storage
              .from("myrun_bk")
              .remove([fileName]);

            if (storageError) {
              console.error(
                "Error deleting image from storage:",
                storageError.message
              );
            }
          }

          // 2. ลบข้อมูลออกจากฐานข้อมูล Supabase
          const { error: dbError } = await supabase
            .from("myrun_tb")
            .delete()
            .eq("id", id);

          if (dbError) throw dbError;

          // อัปเดต state เพื่อให้ UI แสดงผลข้อมูลที่เหลือ
          setRuns(runs.filter((run) => run.id !== id));

          Swal.fire("ลบสำเร็จ!", "ข้อมูลการวิ่งถูกลบเรียบร้อยแล้ว", "success");
        } catch (ex) {
          Swal.fire({
            icon: "error",
            title: "เกิดข้อผิดพลาด",
            text: "เกิดข้อผิดพลาดในการลบข้อมูล กรุณาลองอีกครั้ง: " + ex.message,
            confirmButtonText: "ตกลง",
          });
          console.error("Error deleting run:", ex);
        }
      }
    });
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100">
      <div className="w-10/12 md:w-10/12 border border-gray-300 p-6 shadow-md rounded-lg bg-white">
        <h1 className="text-2xl font-bold text-center text-blue-700 mb-4">
          MyRun APP (Supabase)
        </h1>
        <h2 className="text-xl font-semibold text-center text-blue-700 mb-6">
          ข้อมูลบันทึกการวิ่ง
        </h2>
        <FaRunning className="block mx-auto w-30 h-30 mt-10" />

        <div className="my-8 flex justify-end">
          <Link
            to="/createmyrun"
            className="bg-blue-700 p-3 rounded text-white hover:bg-blue-800 mt-5 inline-block"
          >
            เพิ่มข้อมูลการวิ่ง
          </Link>
        </div>

        <table className="w-full border-collapse border border-gray-700 text-sm">
          <thead>
            <tr className="bg-gray-300">
              <th className="border border-gray-700 p-2 text-center">No.</th>
              <th className="border border-gray-700 p-2 text-center">วันที่วิ่ง</th>
              <th className="border border-gray-700 p-2 text-center">รูปที่วิ่ง</th>
              <th className="border border-gray-700 p-2 text-center">ระยะทาง (km)</th>
              <th className="border border-gray-700 p-2 text-center">สถานที่วิ่ง</th>            </tr>
          </thead>
          <tbody>
            {runs.length === 0 ? (
              <tr>
                <td colSpan="6" className="text-center p-4 text-gray-500">
                  ไม่มีข้อมูลการวิ่ง
                </td>
              </tr>
            ) : (
              runs.map((run, index) => (
                <tr key={run?.id ?? index}>
                  <td className="border border-gray-700 p-2 text-center">{index + 1}</td>
                  <td className="border border-gray-700 p-2 text-center">
                    {run?.created_at ? new Date(run.created_at).toLocaleDateString("th-TH") : "-"}
                  </td>
                  <td className="border border-gray-700 p-2 text-center">
                    {run?.run_image_url ? (
                      <img
                        src={run.run_image_url}
                        alt="รูปการวิ่ง"
                        className="w-20 mx-auto"
                      />
                    ) : (
                      "-"
                    )}
                  </td>
                  <td className="border border-gray-700 p-2 text-center">
                    {run?.run_distance ?? "-"} {run?.run_distance ? " km" : ""}
                  </td>
                  <td className="border border-gray-700 p-2 text-center">{run?.run_place ?? "-"}</td>
                  <td className="border border-gray-700 p-2 text-center">
                    <Link
                      to="/updatemyrun"
                      className="text-green-500 underline mx-2 cursor-pointer"
                    >
                      แก้ไข
                    </Link>
                    <button
                      onClick={() => handleDelete(run?.id, run?.run_image_url)}
                      className="text-red-500 underline mx-2 cursor-pointer"
                    >
                      ลบ
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
