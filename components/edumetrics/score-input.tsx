"use client"

import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { X } from "lucide-react"
import type { ScoreEntry } from "@/lib/edumetrics/types"

interface ScoreInputProps {
  entry: ScoreEntry
  index: number
  onUpdate: (id: string, field: "score" | "totalItems", value: number) => void
  onRemove: (id: string) => void
  canRemove: boolean
}

export function ScoreInput({ entry, index, onUpdate, onRemove, canRemove }: ScoreInputProps) {
  return (
    <div className="flex items-center gap-2">
      <span className="text-sm text-muted-foreground w-6">{index + 1}.</span>
      <div className="flex items-center gap-1 flex-1">
        <Input
          type="number"
          min={0}
          max={entry.totalItems || 100}
          value={entry.score}
          onChange={(e) => onUpdate(entry.id, "score", Math.max(0, parseInt(e.target.value) || 0))}
          className="w-20 text-center"
          placeholder="0"
        />
        <span className="text-muted-foreground">/</span>
        <Input
          type="number"
          min={1}
          max={100}
          value={entry.totalItems}
          onChange={(e) => onUpdate(entry.id, "totalItems", Math.max(1, parseInt(e.target.value) || 1))}
          className="w-20 text-center"
          placeholder="10"
        />
      </div>
      <span className="text-sm text-muted-foreground w-16 text-right">
        {entry.totalItems > 0 ? `${Math.round((entry.score / entry.totalItems) * 100)}%` : "0%"}
      </span>
      {canRemove && (
        <Button
          type="button"
          variant="ghost"
          size="icon"
          className="h-8 w-8 text-muted-foreground hover:text-destructive"
          onClick={() => onRemove(entry.id)}
        >
          <X className="w-4 h-4" />
        </Button>
      )}
    </div>
  )
}
