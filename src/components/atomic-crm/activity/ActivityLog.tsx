import { InfiniteListBase } from "ra-core";
import type { Identifier } from "ra-core";

import { ActivityLogContext } from "./ActivityLogContext";
import { ActivityLogIterator } from "./ActivityLogIterator";

type ActivityLogProps = {
  companyId?: Identifier;
  contactId?: Identifier;
  pageSize?: number;
  context?: "company" | "contact" | "deal" | "all";
  empty?: React.ReactNode;
};

export function ActivityLog({
  companyId,
  contactId,
  pageSize = 20,
  context = "all",
  empty,
}: ActivityLogProps) {
  const filter: Record<string, Identifier> = {};
  if (companyId) {
    filter.company_id = companyId;
  }
  if (contactId) {
    filter.contact_id = contactId;
  }

  return (
    <ActivityLogContext.Provider value={context}>
      <InfiniteListBase
        resource="activity_log"
        filter={filter}
        sort={{ field: "date", order: "DESC" }}
        perPage={pageSize}
        disableSyncWithLocation
        storeKey={false}
        empty={empty}
      >
        <ActivityLogIterator />
      </InfiniteListBase>
    </ActivityLogContext.Provider>
  );
}
