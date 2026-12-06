import { useEffect, useMemo, useState } from "react"
import { Wheat, X } from "lucide-react"
import { toast } from "sonner"
import { Card } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import KalorixiaLoader from "@/components/KalorixiaLoader"
import { IngredienteCombobox } from "@/components/IngredienteCombobox"
import { useConfirm } from "@/components/ConfirmDialog"
import {
  foodGroupsService,
  type GrupoAlimentos,
  type IngredienteCatalogo,
} from "@/services/foodGroups.service"

export default function FoodGroups() {
  const confirm = useConfirm()
  const [groups, setGroups] = useState<GrupoAlimentos[]>([])
  const [catalogo, setCatalogo] = useState<IngredienteCatalogo[]>([])
  const [loading, setLoading] = useState(true)
  const [savingId, setSavingId] = useState<number | null>(null)

  useEffect(() => {
    ;(async () => {
      try {
        const [grupos, ingredientes] = await Promise.all([
          foodGroupsService.list(),
          foodGroupsService.listIngredientesCatalogo(),
        ])
        setGroups(grupos)
        setCatalogo(ingredientes)
      } catch (error) {
        toast.error(
          error instanceof Error
            ? error.message
            : "No se pudieron cargar los grupos de alimentos"
        )
      } finally {
        setLoading(false)
      }
    })()
  }, [])

  const guardar = async (
    grupo: GrupoAlimentos,
    ids: number[],
    mensajeExito: string
  ) => {
    setSavingId(grupo.id_restriccion)
    try {
      const actualizado = await foodGroupsService.replaceIngredientes(
        grupo.id_restriccion,
        ids
      )
      setGroups((prev) =>
        prev.map((g) =>
          g.id_restriccion === actualizado.id_restriccion ? actualizado : g
        )
      )
      toast.success(mensajeExito)
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "No se pudieron guardar los ingredientes del grupo"
      )
    } finally {
      setSavingId(null)
    }
  }

  const sumar = (grupo: GrupoAlimentos, ingrediente: IngredienteCatalogo) =>
    guardar(
      grupo,
      [...grupo.ingredientes.map((i) => i.id_ingrediente), ingrediente.id],
      `Se sumó ${ingrediente.nombre} a ${grupo.nombre}`
    )

  const quitar = async (
    grupo: GrupoAlimentos,
    ingrediente: GrupoAlimentos["ingredientes"][number]
  ) => {
    const ok = await confirm({
      title: `¿Quitar ${ingrediente.nombre} de ${grupo.nombre}?`,
      description: `Los pacientes que evitan ${grupo.nombre} podrán volver a recibir recetas con ${ingrediente.nombre} desde el próximo borrador.`,
      confirmText: "Quitar",
    })
    if (!ok) return
    await guardar(
      grupo,
      grupo.ingredientes
        .filter((i) => i.id_ingrediente !== ingrediente.id_ingrediente)
        .map((i) => i.id_ingrediente),
      `Se quitó ${ingrediente.nombre} de ${grupo.nombre}`
    )
  }

  const opcionesPorGrupo = useMemo(() => {
    const map = new Map<number, IngredienteCatalogo[]>()
    for (const g of groups) {
      const propios = new Set(g.ingredientes.map((i) => i.id_ingrediente))
      map.set(
        g.id_restriccion,
        catalogo.filter((c) => !propios.has(c.id))
      )
    }
    return map
  }, [groups, catalogo])

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <div>
        <h1 className="flex items-center gap-2 font-heading text-3xl font-bold text-foreground">
          <Wheat className="h-7 w-7 text-primary" /> Grupos de alimentos
        </h1>
        <p className="text-sm text-muted-foreground">
          Ingredientes que incluye cada grupo. El Copiloto descarta para un
          paciente las recetas con ingredientes de los grupos que evita, desde
          el próximo borrador.
        </p>
      </div>

      {loading ? (
        <div className="flex justify-center py-12">
          <KalorixiaLoader />
        </div>
      ) : groups.length === 0 ? (
        <p className="p-8 text-center text-sm text-muted-foreground">
          Sin grupos de alimentos para mostrar.
        </p>
      ) : (
        <div className="grid gap-4">
          {groups.map((g) => {
            const guardando = savingId === g.id_restriccion
            return (
              <Card key={g.id_restriccion} className="space-y-3 p-5">
                <div>
                  <div className="flex flex-wrap items-baseline gap-2">
                    <h2 className="text-lg font-semibold text-foreground">
                      {g.nombre}
                    </h2>
                    <span className="text-xs text-muted-foreground">
                      {g.ingredientes.length}{" "}
                      {g.ingredientes.length === 1
                        ? "ingrediente"
                        : "ingredientes"}
                    </span>
                  </div>
                  {g.descripcion && (
                    <p className="text-sm text-muted-foreground">
                      {g.descripcion}
                    </p>
                  )}
                </div>

                {g.ingredientes.length === 0 ? (
                  <p className="text-sm text-muted-foreground">
                    Sin ingredientes: este grupo no filtra nada todavía.
                  </p>
                ) : (
                  <div className="flex flex-wrap gap-2">
                    {g.ingredientes.map((i) => (
                      <Badge
                        key={i.id_ingrediente}
                        variant="secondary"
                        className="gap-1 pr-1"
                      >
                        {i.nombre}
                        <button
                          type="button"
                          aria-label={`Quitar ${i.nombre} de ${g.nombre}`}
                          disabled={guardando}
                          onClick={() => quitar(g, i)}
                          className="rounded-full p-0.5 hover:bg-foreground/10 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                          <X className="h-3 w-3" />
                        </button>
                      </Badge>
                    ))}
                  </div>
                )}

                <div className="flex max-w-md">
                  <IngredienteCombobox
                    opciones={opcionesPorGrupo.get(g.id_restriccion) ?? []}
                    onSelect={(ing) => sumar(g, ing)}
                    disabled={guardando}
                    grupo={g.nombre}
                  />
                </div>
              </Card>
            )
          })}
        </div>
      )}
    </div>
  )
}
