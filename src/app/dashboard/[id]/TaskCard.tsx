"use client";

import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { Task } from "./types";
import { useLanguage } from "@/components/LanguageProvider";
import { Calendar, MessageSquare, Edit2, Trash2 } from "lucide-react";

interface TaskCardProps {
  task: Task;
  isDeveloper: boolean;
  onEdit: () => void;
  onDelete: () => void;
  isDragging?: boolean;
}

const priorityColors = {
  low: "bg-gray-100 text-gray-600 dark:bg-gray-700 dark:text-gray-300",
  medium: "bg-yellow-100 text-yellow-600 dark:bg-yellow-900 dark:text-yellow-300",
  high: "bg-red-100 text-red-600 dark:bg-red-900 dark:text-red-300",
};

export function TaskCard({
  task,
  isDeveloper,
  onEdit,
  onDelete,
  isDragging = false,
}: TaskCardProps) {
  const { t } = useLanguage();
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging: isSortableDragging,
  } = useSortable({ id: task.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  const getDueDateStatus = () => {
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

  const dueDateStatus = getDueDateStatus();

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...attributes}
      {...listeners}
      className={`bg-white dark:bg-gray-700 rounded-lg p-3 shadow-sm border border-gray-200 dark:border-gray-600 cursor-grab active:cursor-grabbing ${
        isSortableDragging || isDragging ? "opacity-50" : ""
      }`}
    >
      <div className="flex items-start justify-between gap-2">
        <h3 className="font-medium text-gray-900 dark:text-white text-sm">
          {task.title}
        </h3>
        {isDeveloper && (
          <div className="flex items-center gap-1">
            <button
              onClick={(e) => {
                e.stopPropagation();
                onEdit();
              }}
              className="p-1 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
            >
              <Edit2 size={14} />
            </button>
            <button
              onClick={(e) => {
                e.stopPropagation();
                onDelete();
              }}
              className="p-1 text-gray-400 hover:text-red-600"
            >
              <Trash2 size={14} />
            </button>
          </div>
        )}
      </div>

      {task.description && (
        <p className="text-xs text-gray-500 dark:text-gray-400 mt-1 line-clamp-2">
          {task.description}
        </p>
      )}

      <div className="flex items-center gap-2 mt-3">
        <span
          className={`text-xs px-2 py-0.5 rounded ${priorityColors[task.priority as keyof typeof priorityColors]}`}
        >
          {t(`task.priority.${task.priority}`)}
        </span>

        {task._count && task._count.comments > 0 && (
          <span className="flex items-center gap-1 text-xs text-gray-500 dark:text-gray-400">
            <MessageSquare size={12} />
            {task._count.comments}
          </span>
        )}
      </div>

      {task.dueDate && (
        <div className="flex items-center gap-1 mt-2">
          <Calendar size={12} className="text-gray-400" />
          {dueDateStatus?.type === "overdue" ? (
            <span className="text-xs text-red-600 dark:text-red-400">
              {t("task.due.overdue").replace("{days}", String(dueDateStatus.days))}
            </span>
          ) : dueDateStatus?.type === "soon" ? (
            <span className="text-xs text-yellow-600 dark:text-yellow-400">
              {t("task.due.soon")}
            </span>
          ) : (
            <span className="text-xs text-gray-500 dark:text-gray-400">
              {new Date(task.dueDate).toLocaleDateString("zh-CN")}
            </span>
          )}
        </div>
      )}

      {task.assignee && (
        <div className="mt-2 flex items-center gap-1">
          <div className="w-5 h-5 rounded-full bg-blue-500 flex items-center justify-center text-xs text-white">
            {(task.assignee.name || task.assignee.username).charAt(0).toUpperCase()}
          </div>
          <span className="text-xs text-gray-500 dark:text-gray-400">
            {task.assignee.name || task.assignee.username}
          </span>
        </div>
      )}
    </div>
  );
}
