import { ReactNode, useState } from 'react';
import { FormContext } from './FormContext';

type ValidationSchema<T> = {
  [K in keyof T]?: (value: T[K], allValues: T) => string | undefined;
};

interface FormProps<T> {
  initialValues: T;
  onSubmit: (values: T) => void | Promise<void>;
  validationSchema?: ValidationSchema<T>;
  children: ReactNode;
}

export function Form<T extends Record<string, unknown>>({
  initialValues,
  onSubmit,
  validationSchema,
  children,
}: FormProps<T>) {
  const [values, setValues] = useState<T>(initialValues);
  const [errors, setErrors] = useState<Partial<Record<keyof T, string>>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  const validateField = (name: keyof T, value: T[keyof T]): string | undefined => {
    if (validationSchema && validationSchema[name]) {
      const validator = validationSchema[name];
      if (validator) {
        return validator(value, values);
      }
    }
    return undefined;
  };

  const validateAll = (): boolean => {
    const newErrors: Partial<Record<keyof T, string>> = {};
    let isValid = true;

    Object.keys(values).forEach((key) => {
      const fieldName = key as keyof T;
      const error = validateField(fieldName, values[fieldName]);
      if (error) {
        newErrors[fieldName] = error;
        isValid = false;
      }
    });

    setErrors(newErrors);
    return isValid;
  };

  const setValue = <K extends keyof T>(name: K, value: unknown) => {
    setValues((prev) => ({ ...prev, [name]: value as T[K] }));
    const error = validateField(name, value as T[K]);
    setErrors((prev) => ({ ...prev, [name]: error }));
  };

  const submitForm = async () => {
    if (!validateAll()) return;

    setIsSubmitting(true);
    try {
      await onSubmit(values);
    } catch (error) {
      console.error('Form submission error:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <FormContext.Provider
      value={{
        values,
        errors,
        setValue,
        isSubmitting,
        submitForm,
      }}
    >
      <form
        onSubmit={(e) => {
          e.preventDefault();
          submitForm();
        }}
      >
        {children}
      </form>
    </FormContext.Provider>
  );
}