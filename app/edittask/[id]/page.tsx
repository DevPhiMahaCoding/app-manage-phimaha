"use client";
import Image from "next/image";
import imgtask from "../../assets/images/imgtask.png";
import FooterSau from "@/components/FooterSau";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/services/supabaseClient";
import Swal from "sweetalert2";
import Link from "next/link";

export default function Page({ params }: { params: { id: string } }) {
  const [title, setTitle] = useState("");
  const [detail, setDetail] = useState("");
  const [isCompleted, setIsCompleted] = useState(false);
  const [imageSelected, setImageSelected] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const router = useRouter();

  useEffect(() => {
    const fetchTask = async () => {
      const { data, error } = await supabase
        .from("tasks")
        .select("*")
        .eq("id", params.id)
        .single();

      if (error) {
        Swal.fire({
          icon: "error",
          title: "Error",
          text: "Failed to fetch task data: " + error.message,
        });
        return;
      }

      if (data) {
        setTitle(data.title);
        setDetail(data.detail);
        setIsCompleted(data.is_completed);
        setImagePreview(data.image_url);
      }
    };
    fetchTask();
  }, [params.id]);

  const handleSelectPicture = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setImageSelected(file);
      setImagePreview(URL.createObjectURL(file));
    }
  };

  const handleUpdateClick = async () => {
    if (title === "" || detail === "") {
      Swal.fire({
        icon: "warning",
        title: "Warning",
        text: "Please fill in all information",
        confirmButtonText: "OK",
      });
      return;
    }

    let image_url = imagePreview; // default to existing

    if (imageSelected) {
      const new_filename = `${Date.now()}_${imageSelected.name}`;
      const { error: uploadError } = await supabase.storage
        .from("task_bk")
        .upload(new_filename, imageSelected);

      if (uploadError) {
        Swal.fire({
          icon: "error",
          title: "Error",
          text: "Unable to upload image",
          confirmButtonText: "OK",
        });
        return;
      }

      const { data } = await supabase.storage
        .from("task_bk")
        .getPublicUrl(new_filename);
      image_url = data.publicUrl;
    }

    const { error: updateError } = await supabase
      .from("tasks")
      .update({
        title,
        detail,
        image_url,
        is_completed: isCompleted,
      })
      .eq("id", params.id);

    if (updateError) {
      Swal.fire({
        icon: "error",
        title: "Error",
        text: "Unable to update task",
        confirmButtonText: "OK",
      });
    } else {
      Swal.fire({
        icon: "success",
        title: "Success",
        text: "Task updated successfully",
        confirmButtonText: "OK",
      });
      router.push("/alltask");
    }
  };

  return (
    <>
      <div
        className="w-3/4 mx-auto mt-20 flex flex-col items-center border border-gray-100
                      rounded-lg shadow-xl p-10"
      >
        <Image src={imgtask} alt="imgtask" width={75} height={75} />
        <h1 className="text-xl font-bold">Manage Task App</h1>
        <h1 className="text-lg">Edit Task</h1>

        <div className="w-full flex flex-col mt-5">
          <label className="font-semibold">Task Title</label>
          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            type="text"
            className="w-full border border-gray-400 rounded p-2 mb-3 focus:outline-blue-500"
            placeholder="Enter task name"
          />

          <label className="font-semibold">Task Detail</label>
          <textarea
            value={detail}
            onChange={(e) => setDetail(e.target.value)}
            className="w-full border border-gray-400 rounded p-2 focus:outline-blue-500"
            rows={3}
            placeholder="Enter task details"
          ></textarea>

          <label htmlFor="task-status" className="mt-3 font-semibold">Status</label>
          <select
            id="task-status"
            name="status"
            value={isCompleted == true ? "1" : "0"}
            onChange={(e) => setIsCompleted(e.target.value === "1")}
            className="w-full border border-gray-400 rounded p-2"
          >
            <option value="1">Completed</option>
            <option value="0">Incomplete</option>
          </select>

          <label className="mt-3 font-semibold">Task Image</label>
          <input
            type="file"
            id="taskpicture"
            className="hidden"
            onChange={handleSelectPicture}
          />
          <label
            htmlFor="taskpicture"
            className="w-full bg-green-600 p-2 rounded text-center
                                text-white cursor-pointer hover:bg-green-700 mt-1 transition-colors"
          >
            Click to select image
          </label>
          {imagePreview && (
            <div className="mt-3 flex flex-col items-center">
              <p className="text-sm text-gray-500 mb-1">Image Preview:</p>
              <Image
                src={imagePreview}
                alt="Preview"
                width={100}
                height={100}
                className="rounded border border-gray-300"
              />
            </div>
          )}
        </div>

        <button
          className="w-full p-2 bg-blue-600 mt-6 rounded text-white
                                cursor-pointer hover:bg-blue-700 font-bold transition-colors"
          onClick={handleUpdateClick}
        >
          Update Task
        </button>

        <Link href="/alltask" className="mt-5 text-blue-500 hover:text-blue-700 transition-colors">
          - Back to Home Page -
        </Link>
      </div>

      <FooterSau />
    </>
  );
}
