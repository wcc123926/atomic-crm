import { useListContext, useTranslate } from "ra-core";
import { Fragment } from "react";
import { Separator } from "@/components/ui/separator";

import { Task } from "./Task";
import { TaskCreateInline } from "./TaskCreateInline";
import { InfinitePagination } from "../misc/InfinitePagination";
import { isDone, isRecentlyDone } from "./tasksPredicate";

export const TasksIteratorWithCreate = ({
  showContact,
}: {
  showContact?: boolean;
}) => {
  const { isPending, error, data = [] } = useListContext();
  const translate = useTranslate();

  if (isPending || error) return null;

  const tasks = data.filter((task) => !isDone(task) || isRecentlyDone(task));

  return (
    <div className="mt-4">
      <TaskCreateInline />
      {tasks.length > 0 && (
        <div className="mt-4 space-y-4">
          {tasks.map((task, index) => (
            <Fragment key={task.id}>
              <Task task={task} showContact={showContact} />
              {index < tasks.length - 1 && <Separator />}
            </Fragment>
          ))}
        </div>
      )}
      <InfinitePagination />
    </div>
  );
};
