import { MessageSquare, Clock, CheckSquare } from "lucide-react";
import { useTranslate } from "ra-core";

export const ActivityEmptyState = () => {
  const translate = useTranslate();

  return (
    <div className="flex flex-col items-center justify-center py-8 text-center">
      <div className="flex gap-4 mb-4">
        <div className="p-3 bg-muted rounded-full">
          <MessageSquare className="w-5 h-5 text-muted-foreground" />
        </div>
        <div className="p-3 bg-muted rounded-full">
          <CheckSquare className="w-5 h-5 text-muted-foreground" />
        </div>
        <div className="p-3 bg-muted rounded-full">
          <Clock className="w-5 h-5 text-muted-foreground" />
        </div>
      </div>
      <p className="text-muted-foreground text-sm mb-2">
        {translate("crm.activity.empty_title", {
          _: "No activity yet",
        })}
      </p>
      <p className="text-muted-foreground text-xs">
        {translate("crm.activity.empty_hint", {
          _: "Add a note or create a task to start tracking activities for this contact.",
        })}
      </p>
    </div>
  );
};
