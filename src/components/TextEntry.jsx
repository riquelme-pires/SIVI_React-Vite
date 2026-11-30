import { FormField } from './FormField.jsx'
import { useState } from 'react'

export function TextEntry({ label, button, onSave }) {
  const [text, setText] = useState('')
  return (
    <form className="entry-form" onSubmit={(event) => {
      event.preventDefault()
      if (!text.trim()) return
      onSave(text.trim())
      setText('')
    }}>
      <FormField className="field">{label}
        <textarea required rows="2" maxLength={600} value={text} onChange={(event) => setText(event.target.value)} />
      </FormField>
      <button className="button button-outline" disabled={!text.trim()}>{button}</button>
    </form>
  )
}
