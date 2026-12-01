import type { Cliente } from "../Models/clientes-model.ts"
import type { BaseRepository } from "./base-repo.ts"


class ClienteRepository implements BaseRepository<Cliente> {
    getAll(): Promise<Cliente[]> {
        throw new Error("Method not implemented.")
    }
    getById(id: number): Promise<Cliente | null> {
        throw new Error("Method not implemented.")
    }
    create(entity: Cliente): Promise<Cliente> {
        throw new Error("Method not implemented.")
    }
    update(id: number, entity: Partial<Cliente>): Promise<Cliente | null> {
        throw new Error("Method not implemented.")
    }
    delete(id: number): Promise<boolean> {
        throw new Error("Method not implemented.")
    }
}
