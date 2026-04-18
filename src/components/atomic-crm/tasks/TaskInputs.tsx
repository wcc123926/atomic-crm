import { useEffect, useRef, useState } from "react";
import { required, useTranslate, type Identifier } from "ra-core";
import { TextInput } from "@/components/admin/text-input";
import { SelectInput } from "@/components/admin/select-input";
import { DateTimeInput } from "@/components/admin";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { useFormContext, useWatch } from "react-hook-form";

import { useConfigurationContext } from "../root/ConfigurationContext";
import type { Task } from "../types";

export const TaskInputs = ({
  contact_id,
}: {
  contact_id?: Identifier;
}) => {
  const { taskTypes } = useConfigurationContext();
  const translate = useTranslate();
  const [displayMore, setDisplayMore] = useState(false);
  const [isFocused, setIsFocused] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const { control } = useFormContext<Task>();
  const textValue = useWatch({ control, name: "text" });
  const isExpanded = isFocused || !!textValue;

  useEffect(() => {
    if (!textValue) {
      setIsFocused(false);
      const textarea = containerRef.current?.querySelector("textarea");
      if (textarea) {
        textarea.style.height = "";
      }
    }
  }, [textValue]);

  return (
    <div ref={containerRef} className="space-y-2">
      <TextInput
        source="text"
        label={false}
        multiline
        helperText={false}
        placeholder={translate("resources.tasks.fields.text")}
        rows={2}
        inputClassName={cn(
          "transition-[min-height] duration-300 ease-in-out",
          isExpanded && "min-h-[10rem]",
        )}
        onFocus={() => setIsFocused(true)}
        onBlur={() => setIsFocused(false)}
        validate={required()}
      />

      {!displayMore && (
        <div className="flex justify-end items-center gap-2">
          <Button
            variant="link"
            size="sm"
            onClick={() => {
              setDisplayMore(!displayMore);
            }}
            className="text-sm text-muted-foreground underline hover:no-underline p-0 h-auto cursor-pointer"
          >
            {translate("resources.notes.inputs.show_options")}
          </Button>
          <span className="text-sm text-muted-foreground">
            ({translate("resources.tasks.fields.due_date")}, {translate("resources.tasks.fields.type")})
          </span>
        </div>
      )}

      <div
        className={cn(
          "space-y-3 mt-3 overflow-hidden origin-top",
          "transition-transform ease-in-out duration-300",
          !displayMore ? "scale-y-0 max-h-0 h-0" : "scale-y-100",
        )}
      >
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <DateTimeInput
            source="due_date"
            label="resources.tasks.fields.due_date"
            helperText={false}
            className="text-primary"
            defaultValue={new Date().toISOString()}
          />
          <SelectInput
            source="type"
            label="resources.tasks.fields.type"
            choices={taskTypes}
            optionText="label"
            optionValue="value"
            defaultValue="none"
            helperText={false}
          />
        </div>
      </div>
    </div>
  );
};
