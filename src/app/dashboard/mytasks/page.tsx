"use client";

import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import { useLanguage } from "@/components/LanguageProvider";
import { Loader2, Calendar, MessageSquare, AlertTriangle, Edit2, X, Check, CheckCircle, Circle, Clock } from "lucide-react";

interface User {
  id: string;
  username: string;
  name: string | null;
  role?: string;
}

interface Task {
  id: string;
  title: string;
  description: string | null;
  status: string;
  priority: string;
  dueDate: string | null;
  createdAt: string;
  completedAt: string | null;
  board: {
    id: string;
    name: string;
  };
  assignee: {
    id: string;
    username: string;
    name: string | null;
  } | null;
  creator: {
    id: string;
    username: string;
    name: string | null;
  };
  _count: {
    comments: number;
  };
}

export default function MyTasksPage() {
  const { data: session } = useSession();
  const { t } = useLanguage();
  const [tasks, setTasks] = useState<Task[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<"assigned" | "created" | "completed" | "overdue">("assigned");
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [priorityFilter, setPriorityFilter] = useState<string>("");

  const user = session?.user as any;
  const isDeveloper = user?.role === "developer";

  useEffect(() => {
    fetchTasks();
    fetchUsers();
  }, [activeTab]);

  const fetchUsers = async () => {
    try {
      const res = await fetch("/api/users");
      if (res.ok) {
        const data = await res.json();
        setUsers(data);
      }
    } catch (error) {
      console.error("Failed to fetch users:", error);
    }
  };

  const fetchTasks = async () => {
    try {
      const res = await fetch("/api/tasks");
      if (res.ok) {
        const allTasks = await res.json();
        setTasks(allTasks);
      }
    } catch (error) {
      console.error("Failed to fetch tasks:", error);
    } finally {
      setLoading(false);
    }
  };

  const getFilteredTasks = () => {
    const now = new Date();
    const threeDaysFromNow = new Date(now.getTime() + 3 * 24 * 60 * 60 * 1000);

    return tasks.filter((task) => {
      if (priorityFilter && task.priority !== priorityFilter) return false;
      switch (activeTab) {
        case "assigned":
          return task.assignee?.id === user?.id && task.status !== "done";
        case "created":
          return task.creator.id === user?.id && task.status !== "done";
        case "completed":
          return task.status === "done";
        case "overdue":
          return (
            task.dueDate &&
            new Date(task.dueDate) < now &&
            task.status !== "done"
          );
        default:
          return false;
      }
    });
  };

  const handleStatusChange = async (taskId: string, newStatus: string) => {
    try {
      const res = await fetch(`/api/tasks/${taskId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: newStatus }),
      });

      if (res.ok) {
        setTasks(tasks.map(t =>
          t.id === taskId ? { ...t, status: newStatus } : t
        ));
      }
    } catch (error) {
      console.error("Failed to update task status:", error);
    }
  };

  const handleUpdateTask = async (taskId: string, data: any) => {
    try {
      const res = await fetch(`/api/tasks/${taskId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });

      if (res.ok) {
        const updatedTask = await res.json();
        setTasks(tasks.map(t => t.id === taskId ? updatedTask : t));
        setEditingTask(null);
      }
    } catch (error) {
      console.error("Failed to update task:", error);
    }
  };

  const getDueDateStatus = (task: Task) => {
    if (!task.dueDate || task.status === "done") return null;

    const now = new Date();
    const due = new Date(task.dueDate);
    const diffDays = Math.ceil((due.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));

    if (diffDays < 0) {
      return { type: "overdue", days: Math.abs(diffDays) };
    } else if (diffDays <= 3) {
      return { type: "soon" };
    }
    return null;
  };

  const filteredTasks = getFilteredTasks();

  // Sort: overdue tasks first
  const sortedTasks = [...filteredTasks].sort((a, b) => {
    const aStatus = getDueDateStatus(a);
    const bStatus = getDueDateStatus(b);

    if (aStatus?.type === "overdue" && bStatus?.type !== "overdue") return -1;
    if (bStatus?.type === "overdue" && aStatus?.type !== "overdue") return 1;
    if (aStatus?.type === "overdue" && bStatus?.type === "overdue") {
      return (bStatus.days || 0) - (aStatus.days || 0);
    }
    return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
  });

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="animate-spin" size={32} />
      </div>
    );
  }

  const tabs = [
    { key: "assigned", label: t("mytasks.assigned"), count: tasks.filter(t => t.assignee?.id === user?.id && t.status !== "done").length },
    { key: "created", label: t("mytasks.created"), count: tasks.filter(t => t.creator.id === user?.id && t.status !== "done").length },
    { key: "completed", label: t("mytasks.completed"), count: tasks.filter(t => t.status === "done").length },
    { key: "overdue", label: t("mytasks.overdue"), count: tasks.filter(t => t.dueDate && new Date(t.dueDate) < new Date() && t.status !== "done").length },
  ];

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-6">
        {t("mytasks.title")}
      </h1>

      <div className="flex gap-2 mb-6">
        {tabs.map((tab) => (
          <button
            key={tab.key}
            onClick={() => setActiveTab(tab.key as any)}
            className={`px-4 py-2 rounded-md text-sm font-medium transition ${
              activeTab === tab.key
                ? "bg-blue-600 text-white"
                : "bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700"
            }`}
          >
            {tab.label}
            <span className="ml-2 text-xs opacity-75">({tab.count})</span>
          </button>
        ))}
        <select
          value={priorityFilter}
          onChange={(e) => setPriorityFilter(e.target.value)}
          className="ml-auto px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-white text-sm"
        >
          <option value="">{t("task.priority")}: All</option>
          <option value="low">{t("task.priority.low")}</option>
          <option value="medium">{t("task.priority.medium")}</option>
          <option value="high">{t("task.priority.high")}</option>
        </select>
      </div>

      {sortedTasks.length === 0 ? (
        <div className="text-center py-12 text-gray-500 dark:text-gray-400">
          <p>{t("mytasks.noTasks")}</p>
        </div>
      ) : (
        <div className="space-y-3">
          {sortedTasks.map((task) => {
            const dueDateStatus = getDueDateStatus(task);

            return (
              <div
                key={task.id}
                className={`bg-white dark:bg-gray-800 rounded-lg p-4 shadow-sm border ${
                  dueDateStatus?.type === "overdue"
                    ? "border-red-300 dark:border-red-700"
                    : dueDateStatus?.type === "soon"
                    ? "border-yellow-300 dark:border-yellow-700"
                    : "border-gray-200 dark:border-gray-700"
                }`}
              >
                <div className="flex items-start justify-between">
                  <div>
                    <h3 className="font-medium text-gray-900 dark:text-white">
                      {task.title}
                    </h3>
                    {task.description && (
                      <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                        {task.description}
                      </p>
                    )}
                  </div>

                  <div className="flex items-center gap-2">
                    {dueDateStatus?.type === "overdue" && (
                      <span className="flex items-center gap-1 text-sm text-red-600 dark:text-red-400">
                        <AlertTriangle size={16} />
                        {t("task.due.overdue").replace("{days}", String(dueDateStatus.days || 0))}
                      </span>
                    )}
                    {dueDateStatus?.type === "soon" && (
                      <span className="flex items-center gap-1 text-sm text-yellow-600 dark:text-yellow-400">
                        <Calendar size={16} />
                        {t("task.due.soon")}
                      </span>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-4 mt-3 text-sm text-gray-500 dark:text-gray-400">
                  <div className="flex items-center gap-1">
                    {task.status === "todo" && (
                      <button
                        onClick={() => handleStatusChange(task.id, "in_progress")}
                        className="p-1 hover:text-blue-600 dark:hover:text-blue-400"
                        title={t("task.inProgress")}
                      >
                        <Circle size={16} />
                      </button>
                    )}
                    {task.status === "in_progress" && (
                      <button
                        onClick={() => handleStatusChange(task.id, "done")}
                        className="p-1 hover:text-green-600 dark:hover:text-green-400"
                        title={t("task.done")}
                      >
                        <Clock size={16} />
                      </button>
                    )}
                    {task.status === "done" && (
                      <button
                        onClick={() => handleStatusChange(task.id, "todo")}
                        className="p-1 hover:text-gray-600 dark:hover:text-gray-400"
                        title={t("task.todo")}
                      >
                        <CheckCircle size={16} />
                      </button>
                    )}
                    <span className={`${
                      task.status === "done" ? "text-green-600 dark:text-green-400" :
                      task.status === "in_progress" ? "text-blue-600 dark:text-blue-400" : ""
                    }`}>
                      {task.status === "done" ? t("task.done") :
                       task.status === "in_progress" ? t("task.inProgress") : t("task.todo")}
                    </span>
                  </div>

                  <span>{task.board.name}</span>

                  {task._count.comments > 0 && (
                    <span className="flex items-center gap-1">
                      <MessageSquare size={14} />
                      {task._count.comments}
                    </span>
                  )}

                  <span>
                    {t("task.priority." + task.priority)}
                  </span>

                  {isDeveloper && (
                    <button
                      onClick={() => setEditingTask(task)}
                      className="ml-auto p-1 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
                      title={t("common.edit")}
                    >
                      <Edit2 size={14} />
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Edit Task Modal */}
      {editingTask && (
        <TaskModal
          task={editingTask}
          onClose={() => setEditingTask(null)}
          onSubmit={handleUpdateTask}
          users={users}
          t={t}
        />
      )}
    </div>
  );
}

function TaskModal({
  task,
  onClose,
  onSubmit,
  users,
  t,
}: {
  task: Task;
  onClose: () => void;
  onSubmit: (id: string, data: any) => void;
  users: User[];
  t: (key: string) => string;
}) {
  const [formData, setFormData] = useState({
    title: task.title || "",
    description: task.description || "",
    priority: task.priority || "medium",
    assigneeId: task.assignee?.id || "",
    dueDate: task.dueDate ? task.dueDate.split("T")[0] : "",
    status: task.status || "todo",
  });
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    await onSubmit(task.id, formData);
    setSubmitting(false);
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
      <div className="bg-white dark:bg-gray-800 rounded-lg p-6 w-full max-w-md">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-bold text-gray-900 dark:text-white">
            {t("task.edit")}
          </h2>
          <button onClick={onClose} className="text-gray-500 hover:text-gray-700">
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              {t("task.title")}
            </label>
            <input
              type="text"
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              {t("task.description")}
            </label>
            <textarea
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
              rows={3}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              {t("task.status")}
            </label>
            <select
              value={formData.status}
              onChange={(e) => setFormData({ ...formData, status: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
            >
              <option value="todo">{t("task.todo")}</option>
              <option value="in_progress">{t("task.inProgress")}</option>
              <option value="done">{t("task.done")}</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              {t("task.priority")}
            </label>
            <select
              value={formData.priority}
              onChange={(e) => setFormData({ ...formData, priority: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
            >
              <option value="low">{t("task.priority.low")}</option>
              <option value="medium">{t("task.priority.medium")}</option>
              <option value="high">{t("task.priority.high")}</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              {t("task.assignee")}
            </label>
            <select
              value={formData.assigneeId}
              onChange={(e) => setFormData({ ...formData, assigneeId: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
            >
              <option value="">{t("task.unassigned")}</option>
              {users.filter((u) => u.role === "developer").map((user) => (
                <option key={user.id} value={user.id}>
                  {user.name || user.username}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              {t("task.dueDate")}
            </label>
            <input
              type="date"
              value={formData.dueDate}
              onChange={(e) => setFormData({ ...formData, dueDate: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
            />
          </div>

          <div className="flex justify-end gap-2 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-md"
            >
              {t("common.cancel")}
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-50"
            >
              {submitting ? <Loader2 className="animate-spin" size={18} /> : t("common.save")}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
