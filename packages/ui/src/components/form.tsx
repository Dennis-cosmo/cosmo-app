import React from 'react';

export interface FormProps extends React.FormHTMLAttributes<HTMLFormElement> {}
export interface FormFieldProps {
  name: string;
  control: any;
  render: (props: { field: any }) => React.ReactNode;
}
export interface FormItemProps extends React.HTMLAttributes<HTMLDivElement> {}
export interface FormLabelProps extends React.LabelHTMLAttributes<HTMLLabelElement> {}
export interface FormControlProps extends React.HTMLAttributes<HTMLDivElement> {}
export interface FormDescriptionProps extends React.HTMLAttributes<HTMLParagraphElement> {}
export interface FormMessageProps extends React.HTMLAttributes<HTMLParagraphElement> {}

export function Form({ className, ...props }: FormProps) {
  return <form className={`space-y-4 ${className}`} {...props} />;
}

export function FormField({ control, name, render }: FormFieldProps) {
  const field = { name, value: '', onChange: () => {} }; // Simplified for example
  return render({ field });
}

export function FormItem({ className, ...props }: FormItemProps) {
  return <div className={`space-y-2 ${className}`} {...props} />;
}

export function FormLabel({ className, ...props }: FormLabelProps) {
  return (
    <label className={`text-sm font-medium text-gray-700 ${className}`} {...props} />
  );
}

export function FormControl({ className, ...props }: FormControlProps) {
  return <div className={className} {...props} />;
}

export function FormDescription({ className, ...props }: FormDescriptionProps) {
  return (
    <p className={`text-sm text-gray-500 ${className}`} {...props} />
  );
}

export function FormMessage({ className, ...props }: FormMessageProps) {
  return (
    <p className={`text-sm text-red-500 ${className}`} {...props} />
  );
}
