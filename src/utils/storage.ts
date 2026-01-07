import type { Event, Task } from "@/types/task";

const TASKS_KEY = 'tasks'

export const storage = {
    async getTasks(): Promise<Task[]> {
        const result = await chrome.storage.local.get(TASKS_KEY)
        return (result[TASKS_KEY] || []) as Task[]
    },

    async saveTasks(tasks: Task[]): Promise<void> {
        await chrome.storage.local.set({ [TASKS_KEY]: tasks })
    },

    async addTask(task: Task): Promise<void> {
        const tasks = await this.getTasks()
        tasks.push(task)
        await this.saveTasks(tasks)
    },

    async deleteTask(taskId: string): Promise<void> {
        const tasks = await this.getTasks()
        const filteredTasks = tasks.filter((task) => task.id !== taskId)
        await this.saveTasks(filteredTasks)
    },

    async addEvent(taskId: string, event: Event): Promise<void> {
        const tasks = await this.getTasks()
        const task = tasks.find((task) => task.id === taskId)
        if (task) {
            task.events.push(event)
            await this.saveTasks(tasks)
        }
    },

    async deleteEvent(taskId: string, eventId: string): Promise<void> {
        const tasks = await this.getTasks()
        const task = tasks.find((task) => task.id === taskId)
        if (task) {
            task.events = task.events.filter((event) => event.id !== eventId)
            await this.saveTasks(tasks)
        }
    },
}
