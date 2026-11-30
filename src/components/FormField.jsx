import { Children, cloneElement, isValidElement, useId, useState } from 'react'

function validationText(control) {
  const { validity } = control
  if (validity.valid) return ''
  if (validity.badInput) return 'Confira o formato do valor informado.'
  if (validity.valueMissing) return control.tagName === 'SELECT' ? 'Selecione uma opção.' : 'Preencha este campo.'
  if (validity.rangeUnderflow) return 'Valor mínimo permitido: ' + control.min + '.'
  if (validity.rangeOverflow) return 'Valor máximo permitido: ' + control.max + '.'
  return control.validationMessage
}

export function FormField({ children, ...props }) {
  const messageId = useId()
  const [message, setMessage] = useState('')

  return (
    <label {...props}
      onInvalid={(event) => setMessage(validationText(event.target))}
      onInput={(event) => { if (message) setMessage(validationText(event.target)) }}>
      {Children.map(children, (child) => {
        if (!message || !isValidElement(child) || !['input', 'select', 'textarea'].includes(child.type)) return child
        return cloneElement(child, {
          'aria-invalid': true,
          'aria-describedby': [child.props['aria-describedby'], messageId].filter(Boolean).join(' '),
        })
      })}
      {message && <span className="field-error" id={messageId}>{message}</span>}
    </label>
  )
}
