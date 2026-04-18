import {
  ResourceContextProvider,
  ShowBase,
  useDataProvider,
  type DataProvider,
} from "ra-core";
import { render } from "vitest-browser-react";
import { buildContact, StoryWrapper } from "@/test/StoryWrapper";
import { ContactAside } from "./ContactAside";
import type { ContactNote, Task } from "../types";

const mockIsMobile = vi.hoisted(() => vi.fn(() => false));
vi.mock("@/hooks/use-mobile", () => ({
  useIsMobile: mockIsMobile,
}));

describe("ContactShow Activity Integration", () => {
  beforeEach(() => {
    mockIsMobile.mockReturnValue(false);
  });

  describe("ActivityLog filtering by contact", () => {
    it("shows only activities from the current contact", async () => {
      const contact1 = buildContact({ id: 1, first_name: "Ada", last_name: "Lovelace" });
      const contact2 = buildContact({ id: 2, first_name: "Alan", last_name: "Turing" });

      const noteForContact1: ContactNote = {
        id: 101,
        contact_id: 1,
        text: "Note for Ada",
        date: "2025-01-15T10:00:00.000Z",
        sales_id: 1,
        status: "warm",
      };

      const noteForContact2: ContactNote = {
        id: 102,
        contact_id: 2,
        text: "Note for Alan",
        date: "2025-01-15T11:00:00.000Z",
        sales_id: 1,
        status: "cold",
      };

      let dataProvider: DataProvider | null = null;

      const DataProviderListener = () => {
        dataProvider = useDataProvider();
        return null;
      };

      const screen = await render(
        <StoryWrapper
          data={{
            contacts: [contact1, contact2],
            contact_notes: [noteForContact1, noteForContact2],
          }}
        >
          <DataProviderListener />
          <ResourceContextProvider value="contacts">
            <ShowBase id={contact1.id}>
              <ContactAside />
            </ShowBase>
          </ResourceContextProvider>
        </StoryWrapper>,
      );

      await expect.poll(async () => {
        if (!dataProvider) return false;
        const { data: activities } = await dataProvider.getList("activity_log", {
          filter: { contact_id: 1 },
          pagination: { page: 1, perPage: 10 },
          sort: { field: "date", order: "DESC" },
        });
        return activities.length === 1 && activities[0].contactNote?.text === "Note for Ada";
      }).toBe(true);

      await expect.poll(async () => {
        if (!dataProvider) return false;
        const { data: activities } = await dataProvider.getList("activity_log", {
          filter: { contact_id: 1 },
          pagination: { page: 1, perPage: 10 },
          sort: { field: "date", order: "DESC" },
        });
        const hasAlanNote = activities.some(a => a.contactNote?.text === "Note for Alan");
        return !hasAlanNote;
      }).toBe(true);
    });
  });

  describe("Task creation and refresh", () => {
    it("shows inline task creation form instead of popup", async () => {
      const contact = buildContact({ id: 1 });

      const screen = await render(
        <StoryWrapper data={{ contacts: [contact] }}>
          <ResourceContextProvider value="contacts">
            <ShowBase id={contact.id}>
              <ContactAside />
            </ShowBase>
          </ResourceContextProvider>
        </StoryWrapper>,
      );

      await expect.poll(() => {
        const textareas = screen.container.querySelectorAll("textarea");
        return Array.from(textareas).some(
          ta => ta.getAttribute("name") === "text" || 
                 ta.placeholder?.includes("task") ||
                 ta.placeholder?.includes("note")
        );
      }).toBe(true);
    });
  });

  describe("Empty states", () => {
    it("shows friendly empty state for activities when there are no notes", async () => {
      const contact = buildContact({ id: 1 });

      const screen = await render(
        <StoryWrapper
          data={{
            contacts: [contact],
            contact_notes: [],
          }}
        >
          <ResourceContextProvider value="contacts">
            <ShowBase id={contact.id}>
              <ContactAside />
            </ShowBase>
          </ResourceContextProvider>
        </StoryWrapper>,
      );

      await expect.poll(() => {
        const hasNoActivity = screen.container.textContent?.includes("No activity yet") ||
                              screen.container.textContent?.includes("Add a note") ||
                              screen.container.textContent?.includes("create a task");
        return hasNoActivity;
      }).toBe(true);
    });

    it("shows inline task creation form when tasks list is empty", async () => {
      const contact = buildContact({ id: 1 });

      const screen = await render(
        <StoryWrapper
          data={{
            contacts: [contact],
            tasks: [],
          }}
        >
          <ResourceContextProvider value="contacts">
            <ShowBase id={contact.id}>
              <ContactAside />
            </ShowBase>
          </ResourceContextProvider>
        </StoryWrapper>,
      );

      await expect.poll(() => {
        const textareas = screen.container.querySelectorAll("textarea");
        return textareas.length > 0;
      }).toBe(true);
    });
  });
});
