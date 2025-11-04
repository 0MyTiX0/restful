const express = require("express");
const router = express.Router();
const { Tasks } = require("../models");
const { Op } = require("sequelize");
const authenticateToken = require("../middlewares/authenticateToken");

// GET /tasks for specific user
router.get("/", authenticateToken, async (req, res) => {
  try {
    const tasks = await Tasks.findAll({
      where: { userId: req.user.id },
    });

    if (!tasks) {
      return res.status(404).json({ error: "No tasks found" });
    }

    res.json({
      message: "Liste de toutes les tâches",
      count: tasks.length,
      tasks: tasks,
    });
  } catch (error) {
    console.error("❌ Error fetching tasks:", error);
    res.status(500).json({ error: "Failed to fetch tasks" });
  }
});

// GET /tasks/list/:page - Liste paginée des tâches
router.get("/list/:page", async (req, res) => {
  try {
    const page = parseInt(req.params.page) || 1;
    const limit = 10;
    const offset = (page - 1) * limit;

    const tasks = await Tasks.findAndCountAll({
      where: { userId: req.user.id },
      limit,
      offset,
    });

    if (tasks.count === 0) {
      return res.status(404).json({ error: "No tasks found" });
    }

    res.json(tasks);
  } catch (error) {
    console.error("❌ Error fetching tasks:", error);
    res.status(500).json({ error: "Failed to fetch tasks" });
  }
});

// GET /tasks/filter/:filter/:value - Filtrer les tâches
router.get("/filter/:filter/:value", async (req, res) => {
  try {
    const { filter: strFilter, value: strValue } = req.params;
    const filters = strFilter.split(",");
    const values = strValue.split(",");

    if (filters.length !== values.length) {
      return res
        .status(400)
        .json({ error: "Filter and values length mismatch" });
    }

    // Construire l'objet where pour Sequelize
    const whereClause = {};
    filters.forEach((field, index) => {
      whereClause[field] = values[index];
    });

    const tasks = await Tasks.findAll({
      where: whereClause,
    });

    if (tasks.length === 0) {
      return res.status(404).json({ error: "No tasks found" });
    }

    res.json(tasks);
  } catch (error) {
    console.error("❌ Error fetching tasks:", error);
    res.status(500).json({ error: "Failed to fetch tasks" });
  }
});

// POST /tasks - Créer une nouvelle tâche
router.post("/", async (req, res) => {
  try {
    const { title, description, done, datetime } = req.body;

    const task = await Tasks.create({
      title,
      description,
      done: done || false,
      datetime,
    });

    console.log("✅ Task Successfully Created");

    res.status(201).json({
      message: "Task created successfully",
      taskId: task.id,
      task: {
        id: task.id,
        title: task.title,
        description: task.description,
        done: task.done,
        datetime: task.datetime,
      },
    });
  } catch (error) {
    console.error("❌ Error creating task:", error);
    res.status(500).json({ error: "Failed to create task" });
  }
});

// PATCH /tasks/:id - Mettre à jour une tâche
router.patch("/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const { title, description, done, datetime } = req.body;

    // Vérifier si la tâche existe
    const task = await Tasks.findByPk(id);
    if (!task) {
      return res.status(404).json({ error: "Task not found" });
    }

    // Construire l'objet de mise à jour
    const updates = {};
    Object.keys(req.body).forEach((field) => {
      if (req.body[field] !== undefined) {
        console.log(`Field to update: ${field}`);
        updates[field] = req.body[field];
      }
    });

    // Mettre à jour la tâche
    await task.update(updates);

    res.status(200).json({
      message: "Task updated successfully",
      taskId: id,
      updatedFields: { title, description, done, datetime },
    });
  } catch (error) {
    console.error("❌ Error updating task:", error);
    res.status(500).json({ error: "Failed to update task" });
  }
});

// DELETE /tasks/:id - Supprimer une tâche
router.delete("/:id", async (req, res) => {
  try {
    const { id } = req.params;

    // Vérifier si la tâche existe
    const task = await Tasks.findByPk(id);
    if (!task) {
      return res.status(404).json({ error: "Task not found" });
    }

    // Supprimer la tâche
    await task.destroy();

    res.status(204).end();
  } catch (error) {
    console.error("❌ Error deleting task:", error);
    res.status(500).json({ error: "Failed to delete task" });
  }
});

module.exports = router;
