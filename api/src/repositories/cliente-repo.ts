import type { Cliente } from '../models/clientes-model.ts'
import type { BaseRepository } from './base-repo.ts'

class ClienteRepository implements BaseRepository<any> {
    public async getAll()
    {
        return []
    }
    
    public async create(cliente: any)
    {
        return []
    }
    
    public async getById(id: number)
    {
        return []
    }
    
    public GetByNumber(number: string)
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
