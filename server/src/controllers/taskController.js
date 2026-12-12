import Task from "../models/Task.js";
import Comment from "../models/Comment.js";
import Project from "../models/Project.js";
import { hasProjectAccess, isAdmin } from "../utils/accessControl.js";

export async function listTasks(req, res) {
  const filter = {};
  if (req.query.project) {
    const project = await Project.findById(req.query.project);
    if (!project || !hasProjectAccess(req.user, project)) return res.json([]);
    filter.project = project._id;
  } else if (!isAdmin(req.user)) {
    const projects = await Project.find({
      $or: [{ owner: req.user._id }, { members: req.user._id }]
    }, "_id");
    filter.project = { $in: projects.map((project) => project._id) };
  }
  if (req.query.status) filter.status = req.query.status;
  if (req.query.search) filter.title = { $regex: req.query.search, $options: "i" };

  const tasks = await Task.find(filter)
    .populate("assignee", "name email")
    .populate("createdBy", "name email")
    .populate("project", "name")
    .sort({ createdAt: -1 });
  res.json(tasks);
}

export async function createTask(req, res) {
  const { title, description, project, assignee, priority, dueDate } = req.body;
  if (!title || !project) return res.status(400).json({ message: "Title and project are required" });
  const existingProject = await Project.findById(project);
  if (!existingProject) return res.status(404).json({ message: "Project not found" });
  if (!hasProjectAccess(req.user, existingProject)) return res.status(403).json({ message: "Forbidden" });
  const task = await Task.create({ title, description, project, assignee, priority, dueDate, createdBy: req.user._id });
  res.status(201).json(task);
}

export async function updateTask(req, res) {
  const existingTask = await Task.findById(req.params.id);
  if (!existingTask) return res.status(404).json({ message: "Task not found" });
  const project = await Project.findById(existingTask.project);
  if (!hasProjectAccess(req.user, project)) return res.status(403).json({ message: "Forbidden" });
  const allowedFields = ["title", "description", "status", "priority", "assignee", "dueDate"];
  const update = {};
  for (const field of allowedFields) {
    if (req.body?.[field] !== undefined) update[field] = req.body[field];
  }
  const task = await Task.findByIdAndUpdate(req.params.id, update, { new: true, runValidators: true });
  if (!task) return res.status(404).json({ message: "Task not found" });
  res.json(task);
}

export async function deleteTask(req, res) {
  const existingTask = await Task.findById(req.params.id);
  if (!existingTask) return res.status(404).json({ message: "Task not found" });
  const project = await Project.findById(existingTask.project);
  if (!hasProjectAccess(req.user, project)) return res.status(403).json({ message: "Forbidden" });
  const task = await Task.findByIdAndDelete(req.params.id);
  if (!task) return res.status(404).json({ message: "Task not found" });
  await Comment.deleteMany({ task: task._id });
  res.json({ message: "Task deleted" });
}

export async function addComment(req, res) {
  const { body } = req.body;
  if (!body?.trim()) return res.status(400).json({ message: "Comment cannot be empty" });
  const task = await Task.findById(req.params.id);
  if (!task) return res.status(404).json({ message: "Task not found" });
  const project = await Project.findById(task.project);
  if (!hasProjectAccess(req.user, project)) return res.status(403).json({ message: "Forbidden" });
  const comment = await Comment.create({ task: req.params.id, author: req.user._id, body });
  res.status(201).json(comment);
}

export async function getComments(req, res) {
  const task = await Task.findById(req.params.id);
  if (!task) return res.status(404).json({ message: "Task not found" });
  const project = await Project.findById(task.project);
  if (!hasProjectAccess(req.user, project)) return res.status(403).json({ message: "Forbidden" });
  const comments = await Comment.find({ task: req.params.id })
    .populate("author", "name")
    .sort({ createdAt: 1 });
  res.json(comments);
}
