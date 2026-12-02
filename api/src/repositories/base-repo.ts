<<<<<<< HEAD
interface BaseRepository<T> {
=======
export interface BaseRepository<T>{
>>>>>>> 7743089 (cambios de clase 2)
    getAll(): Promise<T[]>;
    getById(id: number): Promise<T | null>;
    create(entity: T): Promise<T>;
    update(id: number, entity: Partial<T>): Promise<T | null>;
    delete(id: number): Promise<boolean>;
}