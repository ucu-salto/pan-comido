export interface BaseRepository<T>{
    getAll(): Promise<T[]>;
    getById(id: number) : Promise<T | null>;
    create(item: T): Promise<T>;
    update(id: number, entity: T): Promise<T | null>;
    delete(id: number): Promise<boolean>;
}