export type Task = {
    id: string,
    name: string,
    events: Event[],
}

export type Event = {
    id: string,
    taskId: string,
    eventType: EventType,
    content: string,
    createdAt: number
}

export type EventType = 'start' | 'stop' | 'memo'
