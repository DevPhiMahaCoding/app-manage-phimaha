"use client";
import Image from "next/image";
import manage from "@/assets/images/manage.png";
import Link from "next/link";
import { useState, useEffect } from "react";
import { supabase } from "@/services/supabaseClient";
import Swal from "sweetalert2";
import FooterSau from "@/components/FooterSau";

type Task = {
  id: string;
  createdAt: string;
  title: string;
  detail: string;
  image_url: string;
  is_completed: boolean;
  updatedAt: string;
};

export default function Page() {
  const [tasks, setTasks] = useState<Task[]>([]);

  useEffect(() => {
    const fetchTasks = async () => {
      try {
        const { data, error } = await supabase.from("tasks").select("*");

        if (error) {
          throw error;
        }

        if (data) {
          setTasks(
            data.map((row) => ({
              id: row.id,
              createdAt: row.createdAt || (row as Record<string, unknown>).created_at,
              title: row.title,
              detail: row.detail,
              image_url: row.image_url,
              is_completed: row.is_completed,
              updatedAt: row.updatedAt || (row as Record<string, unknown>).updated_at,
            })) as Task[],
          );
        }
      } catch (error: unknown) {
        console.error("fetchTasks error: ", error);
        const errorMessage = error instanceof Error ? error.message : String(error);
        Swal.fire({
          icon: "error",
          title: "Warning",
          text: "Found problem fetching data: " + errorMessage,
          confirmButtonText: "OK",
        });
      }
    };
    fetchTasks();
  }, []);

  const handleDeleteClick = async (id: string, image_url: string) => {
    // confirm with user
    const result = await Swal.fire({
      title: "Confirm Delete?",
      text: "This item will be deleted permanently",
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "Yes, delete",
      cancelButtonText: "Cancel",
    });

    if (!result.isConfirmed) {
      return; // nothing to do
    }

    // delete task row
    const { error } = await supabase.from("tasks").delete().eq("id", id);
    if (error) {
      Swal.fire({
        icon: "error",
        title: "Warning",
        text: "Unable to delete data: " + error.message,
        confirmButtonText: "OK",
      });
      return;
    }

    // optionally delete associated image
    if (image_url) {
      const { error: deleteImgErr } = await supabase.storage
        .from("task_bk")
        .remove([image_url.split('/').pop()as string]);
      if (deleteImgErr) {
        console.warn("failed to remove image:", deleteImgErr);
      }
    }

    // update front-end state
    setTasks((prev) => prev.filter((t) => t.id !== id));
  };

  return (
    <>
      {/*--------------header-----------------*/}
      <div
        className="w-3/5 mx-auto flex flex-col items-center font-bold from-0% to-100% bg-linear-to-b from-gray-100 to-gray-300 
     border-gray-500 rounded-lg shadow-xl p-15"
      >
        <Image src={manage} alt="manage" width={160} height={160} priority />
        <h1 className=" text-xl text-gray-700">Manage Tasks App Phimaha</h1>
        <h1 className=" text-lg">All Tasks Management App</h1>
        <div className="w-full flex justify-end mt-6 mb-6">
          <Link
            href="/addtask"
            className="px-5 py-2 bg-red-700 text-white rounded font-bold"
          >
            Please Add Task
          </Link>
        </div>

        {/*-------------show data--------------*/}
        <table className="w-full border border-gray-500 text-sm">
          <thead>
            <tr>
              <th className="border border-gray-500 bg-gray-400 p-2">Image</th>
              <th className="border border-gray-500 bg-gray-400 p-2">
                Task Name
              </th>
              <th className="border border-gray-500 bg-gray-400 p-2">
                Detail
              </th>
              <th className="border border-gray-500 bg-gray-400 p-2">
                Created Date
              </th>
              <th className="border border-gray-500 bg-gray-400 p-2">
                Status
              </th>
              <th className="border border-gray-500 bg-gray-400 p-2">
                Updated Date
              </th>
              <th className="border border-gray-500 bg-gray-400 p-2">
                Update/Delete
              </th>
            </tr>
          </thead>
          <tbody>
            {tasks.map((item) => (
              <tr key={item.id}>
                <td className="border border-gray-500 p-2">
                  <Image
                    src={item.image_url}
                    alt={item.title}
                    width={50}
                    height={50}
                    className="mx-auto"
                  />
                </td>
                <td className="border border-gray-500 p-2">{item.title}</td>
                <td className="border border-gray-500 p-2">{item.detail}</td>
                <td className="border border-gray-500 p-2">
                  {new Date(item.createdAt).toLocaleDateString()}
                </td>
                <td className="border border-gray-500 p-2">
                  {item.is_completed == true ? "Completed" : "Incomplete"}
                </td>
                <td className="border border-gray-500 p-2">
                  {new Date(item.updatedAt).toLocaleDateString()}
                </td>
                <td className="border border-gray-500 p-2 text-center">
                  <Link
                    href={"/edittask/" + item.id}
                    className="cursor-pointer text-green-500"
                  >
                    Edit
                  </Link>
                  {" | "}
                  <button
                    className="cursor-pointer text-red-500"
                    onClick={() => handleDeleteClick(item.id, item.image_url)}
                  >
                    Delete
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <FooterSau />
    </>
  );
}
