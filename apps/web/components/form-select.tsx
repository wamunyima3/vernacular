"use client"

import { cn } from "cn"

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"

export type FormSelectItem = { value: string; label: string }

/**
 * A styled select that posts with its form, like a native <select name>, built on Base UI's
 * accessible Select so every dropdown in the app looks and behaves the same. An item whose
 * value is "" stands for "no choice" and posts an empty value.
 */
export function FormSelect({
  id,
  name,
  items,
  defaultValue,
  value,
  onValueChange,
  required,
  className,
}: {
  id: string
  name: string
  items: FormSelectItem[]
  defaultValue?: string
  value?: string
  onValueChange?: (value: string) => void
  required?: boolean
  className?: string
}) {
  const toSelect = (v: string) => (v === "" ? null : v)
  const options = items.map((i) => ({ value: toSelect(i.value), label: i.label }))
  const state =
    value !== undefined
      ? { value: toSelect(value) }
      : { defaultValue: toSelect(defaultValue ?? items[0]?.value ?? "") }
  return (
    <Select
      name={name}
      required={required}
      items={options}
      {...state}
      onValueChange={onValueChange && ((v) => onValueChange((v as string | null) ?? ""))}
    >
      <SelectTrigger id={id} className={cn("w-full", className)}>
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        {options.map((o) => (
          <SelectItem key={o.value ?? ""} value={o.value}>
            {o.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  )
}
