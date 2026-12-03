import { TaskRepository } from "../../domain/repository/TaskRepository.js";
import { cacheStorage } from "../local/cacheStorage.js";
import { taskApi } from "../remote/taskApi.js";

export class TaskRepositoryImpl extends TaskRepository {
  async getAll() {
    return cacheStorage.getTasks();
  }

  async create(task) {
    const tasks = cacheStorage.getTasks();
    const next = [task, ...tasks];
    cacheStorage.saveTasks(next);
    await taskApi.syncWithCloud(next);
    return task;
  }

  async update(id, changes) {
    const tasks = cacheStorage.getTasks();
    const next = tasks.map((t) => (t.id === id ? { ...t, ...changes } : t));
    cacheStorage.saveTasks(next);
    await taskApi.syncWithCloud(next);
    return next.find((t) => t.id === id);
  }

  async delete(id) {
    const tasks = cacheStorage.getTasks();
    const next = tasks.filter((t) => t.id !== id);
    cacheStorage.saveTasks(next);
    await taskApi.syncWithCloud(next);
    return true;
  }
}
