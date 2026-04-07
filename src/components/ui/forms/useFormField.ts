import { useFormContext } from './FormContext';

export function useFormField<T = unknown>(name: string) {
  const context = useFormContext();

  const value = context.values[name as keyof typeof context.values] as T;
  const error = context.errors[name as keyof typeof context.errors];

  const onChange = (newValue: T) => {
    context.setValue(name as keyof typeof context.values, newValue);
  };

  const submitForm = context.submitForm;

  return {
    value,
    error,
    onChange,
    isSubmitting: context.isSubmitting,
    submitForm,
  };
}