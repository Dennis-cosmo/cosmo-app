import React from 'react';

interface TabsProps extends React.HTMLAttributes<HTMLDivElement> {
  defaultValue?: string;
}

interface TabsContentProps extends React.HTMLAttributes<HTMLDivElement> {
  value: string;
}

interface TabsTriggerProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  value: string;
}

export function Tabs({ defaultValue, className, children, ...props }: TabsProps) {
  return (
    <div className={`space-y-4 ${className}`} {...props}>
      {children}
    </div>
  );
}

export function TabsList({ className, children, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div className={`flex space-x-2 border-b ${className}`} {...props}>
      {children}
    </div>
  );
}

export function TabsTrigger({ value, className, ...props }: TabsTriggerProps) {
  return (
    <button
      className={`px-4 py-2 text-sm font-medium border-b-2 hover:border-primary ${className}`}
      {...props}
    />
  );
}

export function TabsContent({ value, className, ...props }: TabsContentProps) {
  return (
    <div className={`mt-4 ${className}`} {...props} />
  );
}
