"use client";

import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import { useLanguage } from "@/components/LanguageProvider";
import { Loader2, Plus, Trash2, Edit2, X, Check, FileImage, FolderKanban } from "lucide-react";

interface Requirement {
  id: string;
  title: string;
  description: string;
  status: string;
  rejectReason: string | null;
  screenshot: string | null;
  boardId: string | null;
  taskId: string | null;
  creator: {
    id: string;
    username: string;
    name: string | null;
  };
  board: {
    id: string;
    name: string;
  } | null;
  task: {
    id: string;
    title: string;
    status: string;
  } | null;
  createdAt: string;
}

interface Board {
  id: string;
  name: string;
}

export default function RequirementsPage() {
  const { data: session } = useSession();
  const { t } = useLanguage();
  const [requirements, setRequirements] = useState<Requirement[]>([]);
  const [boards, setBoards] = useState<Board[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingReq, setEditingReq] = useState<Requirement | null>(null);
  const [filterStatus, setFilterStatus] = useState<string>("");
  const [uploading, setUploading] = useState(false);
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    screenshot: "",
    boardId: "",
  });

  const user = session?.user as any;
  const isDeveloper = user?.role === "developer";

  useEffect(() => {
    fetchRequirements();
    fetchBoards();
  }, [filterStatus]);

  const fetchRequirements = async () => {
    try {
      const url = filterStatus ? `/api/requirements?status=${filterStatus}` : "/api/requirements";
      const res = await fetch(url);
      if (res.ok) {
        const data = await res.json();
        setRequirements(data);
      }
    } catch (error) {
      console.error("Failed to fetch requirements:", error);
    } finally {
      setLoading(false);
    }
  };

  const fetchBoards = async () => {
    try {
      const res = await fetch("/api/boards");
      if (res.ok) {
        const data = await res.json();
        setBoards(data);
      }
    } catch (error) {
      console.error("Failed to fetch boards:", error);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      const url = editingReq ? `/api/requirements/${editingReq.id}` : "/api/requirements";
      const method = editingReq ? "PUT" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...formData,
          boardId: formData.boardId || null,
        }),
      });

      if (res.ok) {
        fetchRequirements();
        setShowModal(false);
        setEditingReq(null);
        setFormData({ title: "", description: "", screenshot: "", boardId: "" });
      }
    } catch (error) {
      console.error("Failed to save requirement:", error);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm(t("common.confirm") + "?")) return;

    try {
      const res = await fetch(`/api/requirements/${id}`, { method: "DELETE" });
      if (res.ok) {
        setRequirements(requirements.filter((r) => r.id !== id));
      }
    } catch (error) {
      console.error("Failed to delete requirement:", error);
    }
  };

  const handleConvertToTask = async (req: Requirement) => {
    if (!req.boardId) {
      alert("Please select a board first");
      return;
    }

    try {
      const res = await fetch("/api/tasks", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: req.title,
          description: req.description,
          boardId: req.boardId,
          status: "todo",
        }),
      });

      if (res.ok) {
        const task = await res.json();

        // Update requirement with task reference
        await fetch(`/api/requirements/${req.id}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            status: "assigned",
            taskId: task.id,
          }),
        });

        fetchRequirements();
      }
    } catch (error) {
      console.error("Failed to convert to task:", error);
    }
  };

  const handleReject = async (req: Requirement, reason: string) => {
    try {
      const res = await fetch(`/api/requirements/${req.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          status: "rejected",
          rejectReason: reason,
        }),
      });

      if (res.ok) {
        fetchRequirements();
      }
    } catch (error) {
      console.error("Failed to reject requirement:", error);
    }
  };

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate file type
    const allowedTypes = ["image/jpeg", "image/png", "image/gif"];
    if (!allowedTypes.includes(file.type)) {
      alert("Only jpg, png, gif files are allowed");
      return;
    }

    // Validate file size (5MB)
    if (file.size > 5 * 1024 * 1024) {
      alert("File size must be less than 5MB");
      return;
    }

    setUploading(true);
    const uploadFormData = new FormData();
    uploadFormData.append("file", file);

    try {
      const res = await fetch("/api/upload", {
        method: "POST",
        body: uploadFormData,
      });

      if (res.ok) {
        const data = await res.json();
        setFormData((prev) => ({ ...prev, screenshot: data.url }));
      }
    } catch (error) {
      console.error("Upload failed:", error);
    } finally {
      setUploading(false);
    }
  };

  const openEditModal = (req: Requirement) => {
    setEditingReq(req);
    setFormData({
      title: req.title,
      description: req.description,
      screenshot: req.screenshot || "",
      boardId: req.boardId || "",
    });
    setShowModal(true);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="animate-spin" size={32} />
      </div>
    );
  }

  const statusFilters = [
    { key: "", label: "All" },
    { key: "unassigned", label: t("req.status.unassigned") },
    { key: "assigned", label: t("req.status.assigned") },
    { key: "rejected", label: t("req.status.rejected") },
  ];

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
          {t("req.title")}
        </h1>
        <button
          onClick={() => {
            setEditingReq(null);
            setFormData({ title: "", description: "", screenshot: "", boardId: "" });
            setShowModal(true);
          }}
          className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
        >
          <Plus size={18} />
          {t("req.create")}
        </button>
      </div>

      <div className="flex gap-2 mb-6">
        {statusFilters.map((filter) => (
          <button
            key={filter.key}
            onClick={() => setFilterStatus(filter.key)}
            className={`px-4 py-2 rounded-md text-sm font-medium transition ${
              filterStatus === filter.key
                ? "bg-blue-600 text-white"
                : "bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700"
            }`}
          >
            {filter.label}
          </button>
        ))}
      </div>

      {requirements.length === 0 ? (
        <div className="text-center py-12 text-gray-500 dark:text-gray-400">
          <FolderKanban size={48} className="mx-auto mb-4 opacity-50" />
          <p>{t("req.noRequirements")}</p>
        </div>
      ) : (
        <div className="grid gap-4">
          {requirements.map((req) => (
            <div
              key={req.id}
              className="bg-white dark:bg-gray-800 rounded-lg p-4 shadow-sm border border-gray-200 dark:border-gray-700"
            >
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <h3 className="font-semibold text-gray-900 dark:text-white">
                    {req.title}
                  </h3>
                  <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                    {req.description}
                  </p>

                  {req.screenshot && (
                    <div className="mt-2">
                      <img
                        src={req.screenshot}
                        alt="Screenshot"
                        className="max-w-xs rounded border border-gray-200 dark:border-gray-600"
                      />
                    </div>
                  )}

                  <div className="flex items-center gap-4 mt-3 text-sm text-gray-500 dark:text-gray-400">
                    <span
                      className={`px-2 py-0.5 rounded text-xs ${
                        req.status === "unassigned"
                          ? "bg-gray-100 text-gray-600 dark:bg-gray-700 dark:text-gray-300"
                          : req.status === "assigned"
                          ? "bg-green-100 text-green-600 dark:bg-green-900 dark:text-green-300"
                          : "bg-red-100 text-red-600 dark:bg-red-900 dark:text-red-300"
                      }`}
                    >
                      {t(`req.status.${req.status}`)}
                    </span>

                    {req.board && <span>{req.board.name}</span>}

                    {req.task && (
                      <span className="text-blue-600 dark:text-blue-400">
                        Task: {req.task.title}
                      </span>
                    )}

                    <span>
                      {req.creator.name || req.creator.username}
                    </span>
                  </div>

                  {req.rejectReason && (
                    <div className="mt-2 p-2 bg-red-50 dark:bg-red-900/20 rounded text-sm text-red-600 dark:text-red-400">
                      <strong>Reject Reason:</strong> {req.rejectReason}
                    </div>
                  )}
                </div>

                <div className="flex items-center gap-2 ml-4">
                  {isDeveloper && (
                    <>
                      <button
                        onClick={() => openEditModal(req)}
                        className="p-2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
                      >
                        <Edit2 size={16} />
                      </button>
                      {req.status === "unassigned" && req.boardId && (
                        <button
                          onClick={() => handleConvertToTask(req)}
                          className="p-2 text-green-600 hover:text-green-700"
                          title={t("req.convertToTask")}
                        >
                          <Check size={16} />
                        </button>
                      )}
                      {req.status === "unassigned" && (
                        <button
                          onClick={() => {
                            const reason = prompt(t("req.rejectReason"));
                            if (reason) handleReject(req, reason);
                          }}
                          className="p-2 text-red-600 hover:text-red-700"
                          title={t("req.reject")}
                        >
                          <X size={16} />
                        </button>
                      )}
                      <button
                        onClick={() => handleDelete(req.id)}
                        className="p-2 text-gray-400 hover:text-red-600"
                      >
                        <Trash2 size={16} />
                      </button>
                    </>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Create/Edit Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white dark:bg-gray-800 rounded-lg p-6 w-full max-w-lg">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-bold text-gray-900 dark:text-white">
                {editingReq ? t("common.edit") : t("req.create")}
              </h2>
              <button
                onClick={() => setShowModal(false)}
                className="text-gray-500 hover:text-gray-700"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  {t("req.name")}
                </label>
                <input
                  type="text"
                  value={formData.title}
                  onChange={(e) =>
                    setFormData({ ...formData, title: e.target.value })
                  }
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  {t("req.description")}
                </label>
                <textarea
                  value={formData.description}
                  onChange={(e) =>
                    setFormData({ ...formData, description: e.target.value })
                  }
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                  rows={4}
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  {t("req.board")}
                </label>
                <select
                  value={formData.boardId}
                  onChange={(e) =>
                    setFormData({ ...formData, boardId: e.target.value })
                  }
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                >
                  <option value="">{t("board.select")}</option>
                  {boards.map((board) => (
                    <option key={board.id} value={board.id}>
                      {board.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  {t("req.screenshot")}
                </label>
                <div className="flex items-center gap-2">
                  <label className="flex items-center gap-2 px-4 py-2 bg-gray-100 dark:bg-gray-700 rounded-md cursor-pointer hover:bg-gray-200 dark:hover:bg-gray-600">
                    <FileImage size={16} />
                    {uploading ? "Uploading..." : "Upload"}
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/gif"
                      onChange={handleUpload}
                      className="hidden"
                      disabled={uploading}
                    />
                  </label>
                  {formData.screenshot && (
                    <span className="text-sm text-green-600">Uploaded</span>
                  )}
                </div>
                {formData.screenshot && (
                  <img
                    src={formData.screenshot}
                    alt="Preview"
                    className="mt-2 max-w-xs rounded border border-gray-200 dark:border-gray-600"
                  />
                )}
              </div>

              <div className="flex justify-end gap-2 pt-4">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="px-4 py-2 text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-md"
                >
                  {t("common.cancel")}
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
                >
                  {t("common.save")}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
