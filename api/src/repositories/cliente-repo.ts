<<<<<<< HEAD
class ClienteRepository {
    public getAll()
    {
        return []
    }
    public getById()
    {
        return []
    }
    public create(cliente: any)
=======
import type { Cliente } from '../models/clientes-model.ts'
import type { BaseRepository } from './base-repo.ts'

class ClienteRepository implements BaseRepository<any> {
    public async getAll()
>>>>>>> 7743089 (cambios de clase 2)
    {
        return []
    }
    
<<<<<<< HEAD
    public getByName(name: string)
=======
    public async create(cliente: any)
>>>>>>> 7743089 (cambios de clase 2)
    {
        return []
    }
    
<<<<<<< HEAD
    public getByNumber(number: string)
=======
    public async getById(id: number)
    {
        return []
    }
    
    public GetByNumber(number: string)
>>>>>>> 7743089 (cambios de clase 2)
    {
        return []
    }

    public async update(id: number, entity: any)
    {
        return null
    }

    public async delete(id: number)
    {
        return false
    }

    
}
