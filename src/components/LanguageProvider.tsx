"use client";

import { createContext, useContext, useEffect, useState, ReactNode } from "react";

type Language = "zh" | "en";

interface LanguageContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: (key: string) => string;
}

const translations: Record<Language, Record<string, string>> = {
  zh: {
    // Navigation
    "nav.dashboard": "看板",
    "nav.mytasks": "我的任务",
    "nav.requirements": "需求管理",
    "nav.stats": "统计分析",
    "nav.logout": "退出登录",
    "nav.login": "登录",
    "nav.register": "注册",

    // Common
    "common.save": "保存",
    "common.cancel": "取消",
    "common.delete": "删除",
    "common.edit": "编辑",
    "common.create": "创建",
    "common.search": "搜索",
    "common.filter": "筛选",
    "common.confirm": "确认",
    "common.loading": "加载中...",

    // Auth
    "auth.login": "登录",
    "auth.register": "注册",
    "auth.username": "用户名",
    "auth.password": "密码",
    "auth.name": "显示名称",
    "auth.role": "角色",
    "auth.field": "现场人员",
    "auth.developer": "开发人员",
    "auth.loginBtn": "登录",
    "auth.registerBtn": "注册",
    "auth.noAccount": "还没有账号？",
    "auth.hasAccount": "已有账号？",

    // Board
    "board.title": "看板",
    "board.create": "创建看板",
    "board.name": "看板名称",
    "board.description": "描述",
    "board.delete": "删除看板",
    "board.deleteConfirm": "确定要删除这个看板吗？",
    "board.empty": "暂无看板",
    "board.taskCount": "{count} 个任务",
    "board.select": "选择看板",

    // Task
    "task.title": "任务标题",
    "task.description": "描述",
    "task.status": "状态",
    "task.priority": "优先级",
    "task.assignee": "负责人",
    "task.unassigned": "未分配",
    "task.creator": "创建者",
    "task.dueDate": "截止日期",
    "task.comments": "评论",
    "task.create": "创建任务",
    "task.edit": "编辑任务",
    "task.delete": "删除任务",
    "task.deleteConfirm": "确定要删除这个任务吗？",
    "task.completed": "已完成",
    "task.todo": "待办",
    "task.inProgress": "进行中",
    "task.done": "已完成",
    "task.priority.low": "低",
    "task.priority.medium": "中",
    "task.priority.high": "高",
    "task.due.soon": "即将到期",
    "task.due.overdue": "已逾期 {days} 天",
    "task.noTasks": "暂无任务",

    // Requirement
    "req.title": "需求",
    "req.create": "创建需求",
    "req.name": "需求标题",
    "req.description": "需求描述",
    "req.screenshot": "截图",
    "req.board": "关联看板",
    "req.status": "状态",
    "req.status.unassigned": "未分配",
    "req.status.assigned": "已分配",
    "req.status.rejected": "已拒绝",
    "req.convertToTask": "转换为任务",
    "req.reject": "拒绝需求",
    "req.rejectReason": "拒绝原因",
    "req.noRequirements": "暂无需求",

    // Comments
    "comment.add": "添加评论",
    "comment.placeholder": "输入评论...",
    "comment.submit": "提交",
    "comment.delete": "删除评论",
    "comment.noComments": "暂无评论",

    // Activity Log
    "activity.title": "活动日志",
    "activity.noLogs": "暂无活动记录",

    // Stats
    "stats.title": "统计分析",
    "stats.total": "总任务数",
    "stats.completed": "已完成",
    "stats.inProgress": "进行中",
    "stats.overdue": "逾期任务",
    "stats.completionRate": "完成率",
    "stats.statusDistribution": "任务状态分布",
    "stats.priorityDistribution": "优先级分布",
    "stats.boardTaskCount": "各看板任务数量",

    // My Tasks
    "mytasks.title": "我的任务",
    "mytasks.assigned": "分配给我的",
    "mytasks.created": "我创建的",
    "mytasks.completed": "我完成的",
    "mytasks.overdue": "逾期任务",
    "mytasks.noTasks": "暂无任务",
  },
  en: {
    // Navigation
    "nav.dashboard": "Dashboard",
    "nav.mytasks": "My Tasks",
    "nav.requirements": "Requirements",
    "nav.stats": "Statistics",
    "nav.logout": "Logout",
    "nav.login": "Login",
    "nav.register": "Register",

    // Common
    "common.save": "Save",
    "common.cancel": "Cancel",
    "common.delete": "Delete",
    "common.edit": "Edit",
    "common.create": "Create",
    "common.search": "Search",
    "common.filter": "Filter",
    "common.confirm": "Confirm",
    "common.loading": "Loading...",

    // Auth
    "auth.login": "Login",
    "auth.register": "Register",
    "auth.username": "Username",
    "auth.password": "Password",
    "auth.name": "Display Name",
    "auth.role": "Role",
    "auth.field": "Field Staff",
    "auth.developer": "Developer",
    "auth.loginBtn": "Login",
    "auth.registerBtn": "Register",
    "auth.noAccount": "Don't have an account?",
    "auth.hasAccount": "Already have an account?",

    // Board
    "board.title": "Board",
    "board.create": "Create Board",
    "board.name": "Board Name",
    "board.description": "Description",
    "board.delete": "Delete Board",
    "board.deleteConfirm": "Are you sure you want to delete this board?",
    "board.empty": "No boards yet",
    "board.taskCount": "{count} tasks",
    "board.select": "Select a board",

    // Task
    "task.title": "Title",
    "task.description": "Description",
    "task.status": "Status",
    "task.priority": "Priority",
    "task.assignee": "Assignee",
    "task.unassigned": "Unassigned",
    "task.creator": "Creator",
    "task.dueDate": "Due Date",
    "task.comments": "Comments",
    "task.create": "Create Task",
    "task.edit": "Edit Task",
    "task.delete": "Delete Task",
    "task.deleteConfirm": "Are you sure you want to delete this task?",
    "task.completed": "Completed",
    "task.todo": "To Do",
    "task.inProgress": "In Progress",
    "task.done": "Done",
    "task.priority.low": "Low",
    "task.priority.medium": "Medium",
    "task.priority.high": "High",
    "task.due.soon": "Due Soon",
    "task.due.overdue": "Overdue {days} days",
    "task.noTasks": "No tasks",

    // Requirement
    "req.title": "Requirements",
    "req.create": "Create Requirement",
    "req.name": "Title",
    "req.description": "Description",
    "req.screenshot": "Screenshot",
    "req.board": "Related Board",
    "req.status": "Status",
    "req.status.unassigned": "Unassigned",
    "req.status.assigned": "Assigned",
    "req.status.rejected": "Rejected",
    "req.convertToTask": "Convert to Task",
    "req.reject": "Reject",
    "req.rejectReason": "Reject Reason",
    "req.noRequirements": "No requirements",

    // Comments
    "comment.add": "Add Comment",
    "comment.placeholder": "Enter comment...",
    "comment.submit": "Submit",
    "comment.delete": "Delete",
    "comment.noComments": "No comments yet",

    // Activity Log
    "activity.title": "Activity Log",
    "activity.noLogs": "No activity yet",

    // Stats
    "stats.title": "Statistics",
    "stats.total": "Total Tasks",
    "stats.completed": "Completed",
    "stats.inProgress": "In Progress",
    "stats.overdue": "Overdue",
    "stats.completionRate": "Completion Rate",
    "stats.statusDistribution": "Status Distribution",
    "stats.priorityDistribution": "Priority Distribution",
    "stats.boardTaskCount": "Tasks per Board",

    // My Tasks
    "mytasks.title": "My Tasks",
    "mytasks.assigned": "Assigned to Me",
    "mytasks.created": "Created by Me",
    "mytasks.completed": "Completed by Me",
    "mytasks.overdue": "Overdue",
    "mytasks.noTasks": "No tasks",
  },
};

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [language, setLanguageState] = useState<Language>("zh");
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    const savedLang = localStorage.getItem("language") as Language;
    if (savedLang) {
      setLanguageState(savedLang);
    }
    setMounted(true);
  }, []);

  const setLanguage = (lang: Language) => {
    setLanguageState(lang);
    localStorage.setItem("language", lang);
  };

  const t = (key: string): string => {
    const translation = translations[language][key];
    return translation || key;
  };

  if (!mounted) {
    return <>{children}</>;
  }

  return (
    <LanguageContext.Provider value={{ language, setLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const context = useContext(LanguageContext);
  if (context === undefined) {
    throw new Error("useLanguage must be used within a LanguageProvider");
  }
  return context;
}
