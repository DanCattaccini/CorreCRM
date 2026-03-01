"use client";

import { useState, useEffect, useCallback } from "react";
import { Input } from "@/components/ui/input";

export function SearchInput({
  placeholder = "Buscar...",
  debounceMs = 300,
  value: controlledValue,
  onChange,
  ...props
}: {
  placeholder?: string;
  debounceMs?: number;
  value?: string;
  onChange: (value: string) => void;
} & Omit<React.ComponentProps<typeof Input>, "onChange" | "value">) {
  const [local, setLocal] = useState(controlledValue ?? "");

  useEffect(() => {
    const t = setTimeout(() => {
      onChange(local);
    }, debounceMs);
    return () => clearTimeout(t);
  }, [local, debounceMs, onChange]);

  useEffect(() => {
    if (controlledValue !== undefined && controlledValue !== local) {
      setLocal(controlledValue);
    }
  }, [controlledValue]);

  const handleChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => setLocal(e.target.value),
    []
  );

  return (
    <Input
      type="search"
      placeholder={placeholder}
      value={local}
      onChange={handleChange}
      {...props}
    />
  );
}
