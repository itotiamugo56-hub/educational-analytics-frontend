import { createContext, useContext } from 'react';

export interface FormContextValue<T = Record<string, unknown>> {
  values: T;
  errors: Partial<Record<keyof T, string>>;
  setValue: <K extends keyof T>(name: K, value: T[K]) => void;
  isSubmitting: boolean;
  submitForm: () => void;
}

export const FormContext = createContext<FormContextValue | undefined>(undefined);

export const useFormContext = <T = Record<string, unknown>>() => {
  const context = useContext(FormContext);
  if (!context) {
    throw new Error('useFormContext must be used within Form');
  }
  return context as FormContextValue<T>;
};