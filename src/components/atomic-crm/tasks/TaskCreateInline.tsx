import { useQueryClient } from "@tanstack/react-query";
import {
  CreateBase,
  Form,
  useDataProvider,
  useGetIdentity,
  useNotify,
  useRecordContext,
  useTranslate,
  useUpdate,
  type Identifier,
  type RaRecord,
} from "ra-core";
import { useFormContext } from "react-hook-form";
import { SaveButton } from "@/components/admin/form";
import { cn } from "@/lib/utils";

import { TaskInputs } from "./TaskInputs";
import type { Contact } from "../types";

export const TaskCreateInline = ({
  className,
}: {
  className?: string;
}) => {
  const record = useRecordContext<Contact>();
  const { identity } = useGetIdentity();

  if (!record || !identity) return null;

  return (
    <CreateBase resource="tasks" redirect={false}>
      <Form>
        <div className={cn("space-y-3", className)}>
          <TaskInputs contact_id={record.id} />
          <TaskCreateButton record={record} />
        </div>
      </Form>
    </CreateBase>
  );
};

const TaskCreateButton = ({ record }: { record: RaRecord<Identifier> }) => {
  const [update] = useUpdate();
  const notify = useNotify();
  const translate = useTranslate();
  const { identity } = useGetIdentity();
  const { reset } = useFormContext();
  const dataProvider = useDataProvider();
  const queryClient = useQueryClient();

  if (!record || !identity) return null;

  const resetValues = {
    text: "",
    due_date: new Date().toISOString(),
    type: "none",
  };

  const handleSuccess = async (data: any) => {
    reset(resetValues, { keepValues: false });

    queryClient.invalidateQueries({ queryKey: ["tasks", "getList"] });
    queryClient.invalidateQueries({ queryKey: ["contacts", "getOne"] });

    const { data: contact } = await dataProvider.getOne("contacts", {
      id: record.id,
    });
    if (contact) {
      update("contacts", {
        id: record.id as unknown as Identifier,
        data: { last_seen: new Date().toISOString() },
        previousData: contact,
      });
    }

    notify("resources.tasks.added");
  };

  return (
    <div className="flex justify-end">
      <SaveButton
        type="button"
        label={translate("resources.tasks.action.add")}
        transform={(data) => ({
          ...data,
          contact_id: record.id,
          sales_id: identity.id,
          due_date: new Date(data.due_date || new Date()).toISOString(),
        })}
        mutationOptions={{
          onSuccess: handleSuccess,
        }}
      />
    </div>
  );
};
