import { useState } from "react"
import { Combobox } from "@base-ui/react/combobox"
import { ChevronDownIcon } from "lucide-react"

import { cn } from "@/lib/utils"
import type { IngredienteCatalogo } from "@/services/foodGroups.service"

/**
 * Alto de una opción (`h-9`, 2.25rem). El menú mide como mucho diez opciones
 * y el resto se alcanza con scroll.
 */
const LISTA_CLASS = "max-h-[min(calc(10*2.25rem),var(--available-height))]"

/** Minúsculas y sin acentos: "mani" encuentra "Maní". */
function normalizar(texto: string) {
  return texto
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase()
}

const coincide = (item: IngredienteCatalogo, query: string) =>
  normalizar(item.nombre).includes(normalizar(query.trim()))

/**
 * Buscador de ingredientes para sumar a un grupo de alimentos (KAL-133-06).
 * Al elegir una opción llama a `onSelect` y limpia el texto: no hay valor
 * "elegido", la acción es sumar. Quien lo usa saca de `opciones` lo que el
 * grupo ya tiene.
 */
export function IngredienteCombobox({
  opciones,
  onSelect,
  disabled,
  grupo,
}: {
  opciones: IngredienteCatalogo[]
  onSelect: (ingrediente: IngredienteCatalogo) => void
  disabled: boolean
  grupo: string
}) {
  const [texto, setTexto] = useState("")

  return (
    <Combobox.Root<IngredienteCatalogo>
      items={opciones}
      value={null}
      onValueChange={(opcion) => {
        if (!opcion) return
        setTexto("")
        onSelect(opcion)
      }}
      inputValue={texto}
      onInputValueChange={setTexto}
      itemToStringLabel={(item) => item.nombre}
      isItemEqualToValue={(item, actual) => item.id === actual.id}
      filter={coincide}
      autoHighlight
      disabled={disabled}
    >
      <div className="relative min-w-0 flex-1">
        <Combobox.Input
          aria-label={`Sumar ingrediente a ${grupo}`}
          placeholder="Buscá un ingrediente para sumar"
          onKeyDown={(event) => {
            if (event.key === "Enter") event.preventDefault()
          }}
          className="h-9 w-full min-w-0 rounded-lg border border-border bg-background py-2 pr-8 pl-2 text-sm outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 disabled:cursor-not-allowed disabled:opacity-50"
        />
        <Combobox.Trigger
          aria-label="Ver opciones"
          className="absolute inset-y-0 right-0 flex w-8 items-center justify-center text-muted-foreground hover:text-foreground disabled:opacity-50"
        >
          <ChevronDownIcon className="size-4" />
        </Combobox.Trigger>
      </div>
      <Combobox.Portal>
        <Combobox.Positioner
          className="isolate z-50 outline-none"
          align="start"
          sideOffset={4}
        >
          <Combobox.Popup className="w-(--anchor-width) min-w-48 overflow-hidden rounded-2xl bg-popover p-1 text-popover-foreground shadow-2xl ring-1 ring-foreground/5 outline-none dark:ring-foreground/10">
            <Combobox.Empty className="px-3 text-sm text-muted-foreground not-empty:py-2 empty:p-0">
              Sin resultados
            </Combobox.Empty>
            <Combobox.List
              className={cn(LISTA_CLASS, "overflow-y-auto overscroll-contain")}
            >
              {(item: IngredienteCatalogo) => (
                <Combobox.Item
                  key={item.id}
                  value={item}
                  className="flex h-9 cursor-default items-center rounded-xl px-3 text-sm outline-hidden select-none data-highlighted:bg-foreground/10"
                >
                  <span className="truncate">{item.nombre}</span>
                </Combobox.Item>
              )}
            </Combobox.List>
          </Combobox.Popup>
        </Combobox.Positioner>
      </Combobox.Portal>
    </Combobox.Root>
  )
}
