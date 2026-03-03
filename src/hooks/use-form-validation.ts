import { useState, useCallback } from 'react'

interface ValidationRule {
  required?: boolean
  minLength?: number
  maxLength?: number
  pattern?: RegExp
  message?: string
}

interface FieldConfig {
  value: any
  rules?: ValidationRule[]
}

interface FormValidationResult {
  isValid: boolean
  errors: Record<string, string>
  touched: Record<string, boolean>
}

export function useFormValidation<T extends Record<string, FieldConfig>>(
  fields: T
): [FormValidationResult, (field: keyof T) => void, () => boolean] {
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [touched, setTouched] = useState<Record<string, boolean>>({})

  const validateField = useCallback((fieldName: keyof T) => {
    const field = fields[fieldName]
    if (!field?.rules) return true

    const { value, rules } = field

    for (const rule of rules) {
      if (rule.required && (!value || (typeof value === 'string' && !value.trim()))) {
        setErrors(prev => ({
          ...prev,
          [fieldName as string]: rule.message || '此字段为必填项'
        }))
        return false
      }

      if (rule.minLength && typeof value === 'string' && value.length < rule.minLength) {
        setErrors(prev => ({
          ...prev,
          [fieldName as string]: rule.message || `最少需要 ${rule.minLength} 个字符`
        }))
        return false
      }

      if (rule.maxLength && typeof value === 'string' && value.length > rule.maxLength) {
        setErrors(prev => ({
          ...prev,
          [fieldName as string]: rule.message || `最多允许 ${rule.maxLength} 个字符`
        }))
        return false
      }

      if (rule.pattern && typeof value === 'string' && !rule.pattern.test(value)) {
        setErrors(prev => ({
          ...prev,
          [fieldName as string]: rule.message || '格式不正确'
        }))
        return false
      }
    }

    setErrors(prev => {
      const next = { ...prev }
      delete next[fieldName as string]
      return next
    })
    return true
  }, [fields])

  const touchField = useCallback((fieldName: keyof T) => {
    setTouched(prev => ({ ...prev, [fieldName]: true }))
    validateField(fieldName)
  }, [validateField])

  const validateAll = useCallback(() => {
    let isValid = true
    const allTouched: Record<string, boolean> = {}

    for (const fieldName in fields) {
      allTouched[fieldName] = true
      if (!validateField(fieldName as keyof T)) {
        isValid = false
      }
    }

    setTouched(allTouched)
    return isValid
  }, [fields, validateField])

  return [
    { isValid: Object.keys(errors).length === 0, errors, touched },
    touchField,
    validateAll
  ]
}

// 简化的验证函数
export function validateRequired(value: string, fieldName: string): string | null {
  if (!value || !value.trim()) {
    return `${fieldName}为必填项`
  }
  return null
}

export function validateMinLength(value: string, minLength: number, fieldName: string): string | null {
  if (value && value.length < minLength) {
    return `${fieldName}最少需要 ${minLength} 个字符`
  }
  return null
}

export function validatePattern(value: string, pattern: RegExp, message: string): string | null {
  if (value && !pattern.test(value)) {
    return message
  }
  return null
}
