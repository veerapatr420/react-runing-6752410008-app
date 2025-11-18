import React from "react";
import run from "../assets/img/run.jpg";
import { Link } from "react-router-dom";
import Swal from "sweetalert2";
import { supabase } from "../lib/supabaseClient";

export default function CreateMyRun() {
  const [runDate, setRunDate] = React.useState("");
  const [runPlace, setRunPlace] = React.useState("");
  const [runDistance, setRunDistance] = React.useState("");
  const [runFile, setRunFile] = React.useState(null);
  const [runPreview, setRunPreview] = React.useState("");
  const [isSubmitting, setIsSubmitting] = React.useState(false);

  const handleSelectImageAndPreview = (e) => {
    const file = e.target.files?.[0] ?? null;
    if (file) {
      setRunFile(file);
      setRunPreview(URL.createObjectURL(file));
    } else {
      setRunFile(null);
      setRunPreview("");
    }
  };

  const warningAlert = (msg) => {
    Swal.fire({
      icon: "warning",
      title: msg,
      confirmButtonColor: "#3085d6",
      confirmButtonText: "ตกลง",
    });
  };

  const successAlert = (msg) => {
    Swal.fire({
      icon: "success",
      title: msg,
      confirmButtonColor: "#3085d6",
      confirmButtonText: "ตกลง",
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (isSubmitting) return;

    // Validation
    if (!runDate.trim()) {
      warningAlert("กรุณากรอกวันที่วิ่ง");
      return;
    }
    if (!runDistance.toString().trim()) {
      warningAlert("กรุณากรอกระยะทาง (km)");
      return;
    }
    if (!runPlace.trim()) {
      warningAlert("กรุณากรอกสถานที่วิ่ง");
      return;
    }

    setIsSubmitting(true);
    console.log("Submitting run:", { runDate, runPlace, runDistance, hasFile: !!runFile });

    let run_image_url = "";

    try {
      // Upload image if exists
      if (runFile) {
        const newFileName = `${Date.now()}_${runFile.name}`;
        console.log("Uploading file:", newFileName);

        const { data: uploadData, error: uploadError } = await supabase.storage
          .from("myrun_bk")
          .upload(newFileName, runFile, { cacheControl: "3600", upsert: false });

        if (uploadError) {
          console.error("upload error:", uploadError);
          warningAlert("เกิดข้อผิดพลาดในการอัปโหลดรูปภาพ: " + (uploadError.message || JSON.stringify(uploadError)));
          setIsSubmitting(false);
          return;
        }
        console.log("uploadData:", uploadData);

        const { data: urlData } = supabase.storage
          .from("myrun_bk")
          .getPublicUrl(newFileName);

        run_image_url = urlData?.publicUrl ?? "";
        console.log("public url:", run_image_url);
      }

      // Insert to DB
      const insertPayload = {
        run_date: runDate,
        run_place: runPlace,
        run_distance: parseFloat(runDistance),
        run_image_url: run_image_url,
      };
      console.log("Inserting to myrun_tb:", insertPayload);

      const { data: insertData, error: insertError } = await supabase
        .from("myrun_tb")
        .insert([insertPayload])
        .select();

      if (insertError) {
        console.error("insert error:", insertError);
        warningAlert("เกิดข้อผิดพลาดในการบันทึกข้อมูล: " + (insertError.message || JSON.stringify(insertError)));
        setIsSubmitting(false);
        return;
      }

      console.log("insertData:", insertData);
      successAlert("บันทึกข้อมูลการวิ่งเรียบร้อยแล้ว");

      // reset form
      setRunDate("");
      setRunPlace("");
      setRunDistance("");
      setRunFile(null);
      setRunPreview("");

      setTimeout(() => {
        window.location.href = "/showallmyrun";
      }, 800);
    } catch (ex) {
      console.error("submit error:", ex);
      warningAlert("เกิดข้อผิดพลาด โปรดลองอีกครั้ง: " + (ex?.message || ex));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100 py-10">
      <div className="w-11/12 md:w-6/12 border border-gray-300 p-6 shadow-md rounded-lg bg-white">
        <h1 className="text-2xl font-bold text-center text-blue-700">MyRun APP</h1>
        <p className="text-center text-gray-600 mb-4">เพิ่มบันทึกการวิ่ง</p>
        <img src={run} alt="run" className="block mx-auto w-20 mt-2 mb-4" />

        <form onSubmit={handleSubmit}>
          <div className="mb-3">
            <label className="block mb-1">วันที่วิ่ง</label>
            <input
              type="date"
              value={runDate}
              onChange={(e) => setRunDate(e.target.value)}
              className="border border-gray-400 w-full p-2 rounded"
            />
          </div>

          <div className="mb-3">
            <label className="block mb-1">ระยะทาง (km)</label>
            <input
              type="number"
              step="0.01"
              value={runDistance}
              onChange={(e) => setRunDistance(e.target.value)}
              placeholder="เช่น 5, 10, 12.5"
              className="border border-gray-400 w-full p-2 rounded"
            />
          </div>

          <div className="mb-3">
            <label className="block mb-1">สถานที่วิ่ง</label>
            <input
              type="text"
              value={runPlace}
              onChange={(e) => setRunPlace(e.target.value)}
              placeholder="เช่น สวนสาธารณะ, มหาวิทยาลัย..."
              className="border border-gray-400 w-full p-2 rounded"
            />
          </div>

          <div className="mb-4">
            <label className="block mb-1">รูปภาพการวิ่ง (ไม่บังคับ)</label>
            <input
              onChange={handleSelectImageAndPreview}
              type="file"
              id="selectRunImage"
              accept="image/*"
              className="hidden"
            />
            <label
              htmlFor="selectRunImage"
              className="py-2 px-4 bg-blue-600 hover:bg-blue-700 cursor-pointer text-white rounded inline-block"
            >
              เลือกรูปภาพ
            </label>
            {runPreview && (
              <div className="mt-3">
                <img src={runPreview} alt="preview" className="block mx-auto w-32 h-32 object-cover rounded" />
              </div>
            )}
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className={`bg-green-600 w-full ${isSubmitting ? "opacity-60 cursor-not-allowed" : "hover:bg-green-700"} text-white py-3 rounded`}
          >
            {isSubmitting ? "กำลังบันทึก..." : "บันทึกข้อมูลการวิ่ง"}
          </button>

          <div className="text-center mt-4">
            <Link to="/showallmyrun" className="text-blue-600 hover:underline">
              ย้อนกลับไปหน้าข้อมูลบันทึกการวิ่ง
            </Link>
          </div>
        </form>
      </div>
    </div>
  );
}
