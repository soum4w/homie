"use client";

import { useState } from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import { Cancel01Icon, PlusSignIcon } from "@hugeicons/core-free-icons";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "cn";

export function TagSelector({
  label,
  description,
  presets,
  value,
  onChange,
  placeholder = "Add custom...",
  maxItems = 30,
}: {
  label: string;
  description?: string;
  presets: string[];
  value: string[];
  onChange: (next: string[]) => void;
  placeholder?: string;
  maxItems?: number;
}) {
  const [customInput, setCustomInput] = useState("");

  const hasTag = (tag: string) =>
    value.some((v) => v.toLowerCase() === tag.toLowerCase());

  function toggleTag(tag: string) {
    if (hasTag(tag)) {
      onChange(value.filter((v) => v.toLowerCase() !== tag.toLowerCase()));
    } else if (value.length < maxItems) {
      onChange([...value, tag]);
    }
  }

  function addCustom() {
    const trimmed = customInput.trim();
    if (!trimmed) return;
    if (hasTag(trimmed)) {
      setCustomInput("");
      return;
    }
    if (value.length >= maxItems) return;
    onChange([...value, trimmed]);
    setCustomInput("");
  }

  const customTags = value.filter(
    (v) => !presets.some((p) => p.toLowerCase() === v.toLowerCase())
  );

  return (
    <div className="space-y-3">
      <div>
        <Label>{label}</Label>
        {description && (
          <p className="mt-0.5 text-xs text-muted-foreground">{description}</p>
        )}
      </div>

      {/* Preset Chips */}
      <div className="flex flex-wrap gap-2">
        {presets.map((preset) => {
          const selected = hasTag(preset);
          return (
            <button
              key={preset}
              type="button"
              onClick={() => toggleTag(preset)}
              className={cn(
                "rounded-full border px-3 py-1 text-xs font-medium transition-colors",
                selected
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-border bg-background text-foreground hover:bg-muted"
              )}
            >
              {preset}
            </button>
          );
        })}

        {/* Selected Custom Chips */}
        {customTags.map((tag) => (
          <button
            key={tag}
            type="button"
            onClick={() => toggleTag(tag)}
            className="inline-flex items-center gap-1 rounded-full border border-primary bg-primary px-3 py-1 text-xs font-medium text-primary-foreground"
          >
            <span>{tag}</span>
            <HugeiconsIcon icon={Cancel01Icon} strokeWidth={2} className="size-3" />
          </button>
        ))}
      </div>

      {/* Manual Custom Input */}
      <div className="flex gap-2">
        <Input
          value={customInput}
          onChange={(e) => setCustomInput(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              addCustom();
            }
          }}
          maxLength={60}
          placeholder={placeholder}
        />
        <Button
          type="button"
          variant="outline"
          onClick={addCustom}
          disabled={!customInput.trim() || value.length >= maxItems}
        >
          <HugeiconsIcon icon={PlusSignIcon} strokeWidth={2} className="size-4" />
          Add
        </Button>
      </div>
    </div>
  );
}
