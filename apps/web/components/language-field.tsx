import { Field, FieldLabel } from "@/components/ui/field"
import { FormSelect } from "@/components/form-select"

/** A required language choice, posted as `language`. */
export function LanguageField({
  languages,
  defaultValue,
}: {
  languages: { code: string; name: string }[]
  defaultValue?: string
}) {
  return (
    <Field>
      <FieldLabel htmlFor="language">Language</FieldLabel>
      <FormSelect
        id="language"
        name="language"
        required
        defaultValue={defaultValue}
        items={languages.map((l) => ({ value: l.code, label: l.name }))}
      />
    </Field>
  )
}
