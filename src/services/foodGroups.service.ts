import { adminFetch } from "@/services/http"

export interface IngredienteGrupo {
  id_ingrediente: number
  nombre: string
}

export interface GrupoAlimentos {
  id_restriccion: number
  nombre: string
  descripcion: string | null
  ingredientes: IngredienteGrupo[]
}

/** Ingrediente del catálogo público de registro (`id`, no `id_ingrediente`). */
export interface IngredienteCatalogo {
  id: number
  nombre: string
}

export const foodGroupsService = {
  async list(): Promise<GrupoAlimentos[]> {
    const { grupos } = await adminFetch<{ grupos: GrupoAlimentos[] }>(
      "/administradores/grupos-alimentos"
    )
    return grupos
  },

  /** Reemplaza el conjunto entero de ingredientes del grupo (KAL-133-06). */
  async replaceIngredientes(
    idRestriccion: number,
    idsIngrediente: number[]
  ): Promise<GrupoAlimentos> {
    return adminFetch<GrupoAlimentos>(
      `/administradores/grupos-alimentos/${idRestriccion}/ingredientes`,
      { method: "PUT", body: { ids_ingrediente: idsIngrediente } }
    )
  },

  /** Catálogo público: todos los ingredientes, ordenados por nombre. */
  async listIngredientesCatalogo(): Promise<IngredienteCatalogo[]> {
    const { ingredientes } = await adminFetch<{
      ingredientes: IngredienteCatalogo[]
    }>("/pacientes/catalogos/registro")
    return ingredientes
  },
}
