import Project from "../models/Project.js";
import { isAdmin, isProjectOwner } from "../utils/accessControl.js";

export async function listProjects(req, res) {
  const projects = await Project.find({ $or: [{ owner: req.user._id }, { members: req.user._id }] })
    .populate("owner", "name email")
    .sort({ createdAt: -1 });
  res.json(projects);
}

export async function createProject(req, res) {
  const { name, description } = req.body;
  if (!name?.trim()) return res.status(400).json({ message: "Project name is required" });
  const project = await Project.create({ name, description, owner: req.user._id, members: [req.user._id] });
  res.status(201).json(project);
}

export async function updateProject(req, res) {
  const existingProject = await Project.findById(req.params.id);
  if (!existingProject) return res.status(404).json({ message: "Project not found" });
  if (!isAdmin(req.user) && !isProjectOwner(req.user, existingProject)) {
    return res.status(403).json({ message: "Forbidden" });
  }
  const allowedFields = ["name", "description", "members"];
  const update = {};
  for (const field of allowedFields) {
    if (req.body?.[field] !== undefined) update[field] = req.body[field];
  }
  const project = await Project.findByIdAndUpdate(req.params.id, update, { new: true, runValidators: true });
  if (!project) return res.status(404).json({ message: "Project not found" });
  res.json(project);
}

export async function deleteProject(req, res) {
  const existingProject = await Project.findById(req.params.id);
  if (!existingProject) return res.status(404).json({ message: "Project not found" });
  if (!isAdmin(req.user) && !isProjectOwner(req.user, existingProject)) {
    return res.status(403).json({ message: "Forbidden" });
  }
  const project = await Project.findByIdAndDelete(req.params.id);
  if (!project) return res.status(404).json({ message: "Project not found" });
  res.json({ message: "Project deleted" });
}
